const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const promptsFolder = path.join(__dirname, '..', 'prompts');
const promptFilePath = path.join(promptsFolder, 'prompt.txt');

async function sendPromptAndExit() {
  try {
    let text = fs.readFileSync(promptFilePath, 'utf-8').trim();
    text = text.replace(/\n/g, ' ');
    const escapedText = text.replace(/"/g, '\\"').replace(/\$/g, '\\$');

    console.log(`📤 Sending ONCE to copilot %0: ${escapedText}`);

    // Send text - ONLY ONCE
    await new Promise((resolve, reject) => {
      exec(`tmux send-keys -t %0 "${escapedText}"`, (err) => {
        if (err) return reject(err);
        console.log('✅ Text sent');
        resolve();
      });
    });

    // Send Enter - ONLY ONCE
    await new Promise((resolve, reject) => {
      setTimeout(() => {
        exec('tmux send-keys -t %0 Enter', (err) => {
          if (err) return reject(err);
          console.log('✅ Enter sent. EXITING.');
          resolve();
        });
      }, 100);
    });

    process.exit(0);  // SINGLE EXIT

  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

// RUN ONCE AND DIE
sendPromptAndExit();
