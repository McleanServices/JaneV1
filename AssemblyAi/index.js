// Make sure required packages are installed: ws, mic, express
const WebSocket = require("ws");
const mic = require("mic");
const querystring = require("querystring");
const fs = require("fs");
const express = require("express");

// --- Configuration ---
// Prefer API key from environment variable; fallback to hardcoded (not recommended)
const API_KEY = process.env.ASSEMBLYAI_API_KEY || "a01e82f405e24c27ab4df46532b229ed";

const CONNECTION_PARAMS = {
  sampleRate: 16000,
  formatTurns: true,
};
const API_ENDPOINT_BASE_URL = "wss://streaming.assemblyai.com/v3/ws";
const API_ENDPOINT = `${API_ENDPOINT_BASE_URL}?${querystring.stringify(CONNECTION_PARAMS)}`;

// Audio Configuration
const SAMPLE_RATE = CONNECTION_PARAMS.sampleRate;
const CHANNELS = 1;

// Global variables / state
let micInstance = null;
let micInputStream = null;
let ws = null;
let stopRequested = false;
let recordedFrames = []; // Store audio frames for WAV file
let isRunning = false;

// --- Helper functions ---
function clearLine() {
  process.stdout.write("" + " ".repeat(80) + "");
}

function formatTimestamp(timestamp) {
  return new Date(timestamp * 1000).toISOString();
}

function createWavHeader(sampleRate, channels, dataLength) {
  const buffer = Buffer.alloc(44);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataLength, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels * 2, 28);
  buffer.writeUInt16LE(channels * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataLength, 40);
  return buffer;
}

function saveWavFile() {
  if (recordedFrames.length === 0) {
    console.log("No audio data recorded.");
    return null;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const filename = `recorded_audio_${timestamp}.wav`;

  try {
    const audioData = Buffer.concat(recordedFrames);
    const dataLength = audioData.length;
    const wavHeader = createWavHeader(SAMPLE_RATE, CHANNELS, dataLength);
    const wavFile = Buffer.concat([wavHeader, audioData]);
    fs.writeFileSync(filename, wavFile);
    console.log(`Audio saved to: ${filename}`);
    console.log(`Duration: ${(dataLength / (SAMPLE_RATE * CHANNELS * 2)).toFixed(2)} seconds`);
    return filename;
  } catch (error) {
    console.error(`Error saving WAV file: ${error}`);
    return null;
  }
}

// Start the WebSocket + microphone streaming
async function startStreaming() {
  if (isRunning) {
    throw new Error("Streaming already running");
  }

  stopRequested = false;
  recordedFrames = [];

  console.log("Starting AssemblyAI real-time transcription...");

  ws = new WebSocket(API_ENDPOINT, {
    headers: {
      Authorization: API_KEY,
    },
  });

  ws.on("open", () => {
    console.log("WebSocket connection opened.");
    console.log(`Connected to: ${API_ENDPOINT}`);
    startMicrophone();
  });

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      const msgType = data.type;

      if (msgType === "Begin") {
        const sessionId = data.id;
        const expiresAt = data.expires_at;
        console.log(`\nSession began: ID=${sessionId}, ExpiresAt=${formatTimestamp(expiresAt)}`);
      } else if (msgType === "Turn") {
        const transcript = data.transcript || "";
        const formatted = data.turn_is_formatted;

        if (formatted) {
          clearLine();
          console.log(transcript);
        } else {
          process.stdout.write(`\r${transcript}`);
        }
      } else if (msgType === "Termination") {
        const audioDuration = data.audio_duration_seconds;
        const sessionDuration = data.session_duration_seconds;
        console.log(`\nSession Terminated: Audio Duration=${audioDuration}s, Session Duration=${sessionDuration}s`);
      }
    } catch (error) {
      console.error(`\nError handling message: ${error}`);
      console.error(`Message data: ${message}`);
    }
  });

  ws.on("error", (error) => {
    console.error(`\nWebSocket Error: ${error}`);
    cleanup();
  });

  ws.on("close", (code, reason) => {
    console.log(`\nWebSocket Disconnected: Status=${code}, Msg=${reason}`);
    cleanup();
  });

  setupTerminationHandlers();
  isRunning = true;
  return true;
}

function startMicrophone() {
  try {
    micInstance = mic({
      rate: SAMPLE_RATE.toString(),
      channels: CHANNELS.toString(),
      debug: false,
      exitOnSilence: 6,
    });

    micInputStream = micInstance.getAudioStream();

    micInputStream.on("data", (data) => {
      if (ws && ws.readyState === WebSocket.OPEN && !stopRequested) {
        recordedFrames.push(Buffer.from(data));
        ws.send(data);
      }
    });

    micInputStream.on("error", (err) => {
      console.error(`Microphone Error: ${err}`);
      cleanup();
    });

    micInstance.start();
    console.log("Microphone stream opened successfully.");
    console.log("Speak into your microphone. Press stop via the API to end.");
  } catch (error) {
    console.error(`Error opening microphone stream: ${error}`);
    cleanup();
  }
}

function cleanup() {
  stopRequested = true;

  const savedFile = saveWavFile();

  if (micInstance) {
    try {
      micInstance.stop();
    } catch (error) {
      console.error(`Error stopping microphone: ${error}`);
    }
    micInstance = null;
  }

  if (ws && [WebSocket.OPEN, WebSocket.CONNECTING].includes(ws.readyState)) {
    try {
      if (ws.readyState === WebSocket.OPEN) {
        const terminateMessage = { type: "Terminate" };
        console.log(`Sending termination message: ${JSON.stringify(terminateMessage)}`);
        ws.send(JSON.stringify(terminateMessage));
      }
      ws.close();
    } catch (error) {
      console.error(`Error closing WebSocket: ${error}`);
    }
    ws = null;
  }

  isRunning = false;
  console.log("Cleanup complete.");
  return savedFile;
}

function setupTerminationHandlers() {
  process.on("SIGINT", () => {
    console.log("\nCtrl+C received. Stopping...");
    cleanup();
    setTimeout(() => process.exit(0), 1000);
  });

  process.on("SIGTERM", () => {
    console.log("\nTermination signal received. Stopping...");
    cleanup();
    setTimeout(() => process.exit(0), 1000);
  });

  process.on("uncaughtException", (error) => {
    console.error(`\nUncaught exception: ${error}`);
    cleanup();
    setTimeout(() => process.exit(1), 1000);
  });
}

// --- Simple Express API ---
const app = express();
app.use(express.json());

app.post("/start", async (req, res) => {
  try {
    if (isRunning) return res.status(409).json({ error: "Already running" });
    await startStreaming();
    return res.json({ status: "started" });
  } catch (err) {
    console.error("Failed to start:", err);
    return res.status(500).json({ error: err.message || "failed to start" });
  }
});

app.post("/stop", (req, res) => {
  if (!isRunning) return res.status(409).json({ error: "Not running" });
  const savedFile = cleanup();
  return res.json({ status: "stopped", savedFile });
});

app.get("/status", (req, res) => {
  return res.json({ running: isRunning, recordedFrames: recordedFrames.length });
});

// Start HTTP server if run directly
if (require.main === module) {
  const port = process.env.PORT || 3005;
  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
    console.log("Endpoints: POST /start, POST /stop, GET /status");
  });
}

module.exports = { app, startStreaming, cleanup, isRunning };
