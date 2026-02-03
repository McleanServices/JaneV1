const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const { exec } = require('child_process');
const readline = require('readline');
const fs = require('fs');

// ---- SERIAL SETUP ----
const port = new SerialPort({
  path: '/dev/ttyACM0',
  baudRate: 9600,
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

console.log('Waiting for Arduino input...');

// ---- STDIN SETUP (for reading user input) ----
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Read user input and send to Arduino
rl.on('line', (input) => {
  const color = input.trim();
  if (color) {
    console.log(`Sending color: ${color}`);
    port.write(color + '\n', (err) => {
      if (err) {
        console.error('Error sending to Arduino:', err);
      }
    });
  }
});

// ---- SERIAL HANDLER ----
parser.on('data', (line) => {
  line = line.trim();
  console.log(`Arduino sent: ${line}`);

  if (line.includes('Button 1')) {
    try {
      // Read the prompt from prompt.txt
      let text = fs.readFileSync('prompt.txt', 'utf-8').trim();

      // Replace newlines with spaces (tmux send-keys can't handle literal newlines)
      text = text.replace(/\n/g, ' ');

      // Escape double quotes to avoid breaking shell command
      const escapedText = text.replace(/"/g, '\\"');

      console.log(`Sending to tmux: ${escapedText}`);

      // Send text and press Enter in the tmux window named 'copilot'
      // Escape text properly for tmux send-keys (handles quotes, spaces, special chars)
      const tmuxText = escapedText.replace(/"/g, '\\"').replace(/\$/g, '\\$');
      exec(`tmux send-keys -t copilot:0.0 "${escapedText}"`, (err) => {
        if (err) return console.error('Error sending text:', err);
        setTimeout(() => {
          exec('tmux send-keys -t copilot:0.0 C-m', (err2) => {
            if (err2) console.error('Error sending Enter:', err2);
            else console.log('Text and Enter sent!');
          });
        }, 50); // 50ms delay for shell to process text
      });


    } catch (err) {
      console.error('Error reading prompt.txt:', err);
    }
  }
});


