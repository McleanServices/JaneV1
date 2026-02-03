const { exec } = require('child_process');

async function sendEnterAndExit() {
  try {
    console.log('📤 Sending Enter ONLY to copilot %0');

    await new Promise((resolve, reject) => {
      exec('tmux send-keys -t %0 Enter', (err) => {
        if (err) return reject(err);
        console.log('✅ Enter sent. EXITING.');
        resolve();
      });
    });

    process.exit(0);

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

// RUN ONCE AND DIE
sendEnterAndExit();
