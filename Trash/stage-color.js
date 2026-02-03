// main.js
const { spawn } = require('child_process');

// Get color from command-line argument
const color = process.argv[2];

if (!color) {
  console.error('Please provide a color as an argument.');
  process.exit(1);
}

const child = spawn('node', ['change-arduino-color.js', color]);

child.stdout.on('data', (data) => {
  console.log(`[Child stdout]: ${data.toString()}`);
});

child.stderr.on('data', (data) => {
  console.error(`[Child stderr]: ${data.toString()}`);
});

child.on('exit', (code) => {
  console.log(`Child process exited with code ${code}`);
});
