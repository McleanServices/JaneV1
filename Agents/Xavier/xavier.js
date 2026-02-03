const fs = require('fs');
const { exec } = require('child_process');

const promptsFolder = './Prompts';

// Function to send prompt to tmux
function sendPrompt() {
  try {
    let text = fs.readFileSync('prompts/prompt.txt', 'utf-8').trim();
    text = text.replace(/\n/g, ' '); // Replace newlines
    const escapedText = text.replace(/"/g, '\\"').replace(/\$/g, '\\$');

    console.log(`Sending to tmux: ${escapedText}`);

    exec(`tmux send-keys -t jane:0.0 "${escapedText}"`, (err) => {
      if (err) return console.error('Error sending text:', err);

      setTimeout(() => {
        exec('tmux send-keys -t jane:0.0 "clear" C-m', (err2) => {
          if (err2) console.error('Error sending Enter:', err2);
          else console.log('Text and Enter sent!');
        });
      }, 50);
    });
  } catch (err) {
    console.error('Error reading prompt.txt:', err);
  }
}

// Initial send
sendPrompt();

// Watch the folder for new files
fs.watch(promptsFolder, (eventType, filename) => {
  if (filename && filename.endsWith('.md')) {
    console.log(`Detected .md file (${filename}) in ${promptsFolder}. Exiting script.`);
    process.exit(0); // Quit when a .md file appears
  }
});

// Optional: also check periodically in case fs.watch misses something
setInterval(() => {
  const files = fs.readdirSync(promptsFolder);
  if (files.some(file => file.endsWith('.md'))) {
    console.log(`Detected .md file in ${promptsFolder}. Exiting script.`);
    process.exit(0);
  }
}, 2000); // Check every 2 seconds
