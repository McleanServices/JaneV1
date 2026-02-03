const { exec } = require("child_process");

// Name of your tmux session
const TMUX_SESSION = "copilot_session";

// The message you want to send
const MESSAGE = "Explain what this project does";

// Escape quotes for shell safety
const escapedMessage = MESSAGE.replace(/"/g, '\\"');

// Send the text
exec(`tmux send-keys -t ${TMUX_SESSION} "${escapedMessage}"`, (err) => {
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
});

