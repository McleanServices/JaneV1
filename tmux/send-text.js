const { exec } = require("child_process");

const TMUX_SESSION = "copilot_session";

// Get message and optional webhookUrl from command line arguments
const MESSAGE = process.argv[2];
const WEBHOOK_URL = process.argv[3];

if (!MESSAGE) {
  console.error("❌ No message provided.");
  process.exit(1);
}

// Escape quotes for shell safety
const escapeForTmux = (s) => (s ? s.replace(/"/g, '\\"') : s);
const escapedMessage = escapeForTmux(MESSAGE);
const escapedWebhook = escapeForTmux(WEBHOOK_URL);

// Combine message and webhookUrl if provided
const combined = escapedWebhook ? `${escapedMessage} ${escapedWebhook}` : escapedMessage;

// Send the combined message to tmux, then press Enter once
exec(`tmux send-keys -t ${TMUX_SESSION} "${combined}"`, (err) => {
  if (err) {
    console.error("❌ Failed to send text:", err.message);
    process.exit(1);
  }
  console.log("✅ Text sent");

  // Send Enter immediately after
  exec(`tmux send-keys -t ${TMUX_SESSION} Enter`, (err2) => {
    if (err2) {
      console.error("❌ Failed to send Enter:", err2.message);
      process.exit(1);
    }
    console.log("✅ Enter sent. Done.");
    process.exit(0);
  });
  exec(`tmux send-keys -t ${TMUX_SESSION} Enter`, (err2) => {
    if (err2) {
      console.error("❌ Failed to send Enter:", err2.message);
      process.exit(1);
    }
    console.log("✅ Enter sent. Done.");
    process.exit(0);
  });
});
