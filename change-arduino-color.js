// change-arduino-color.js
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const port = new SerialPort({
  path: '/dev/ttyACM0',
  baudRate: 9600,
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

const color = process.argv[2];

if (!color) {
  console.error('Please provide a color as an argument.');
  process.exit(1);
}

parser.on('data', (line) => {
  console.log(`Arduino says: ${line}`);
});

// Wait for the port to open
port.on('open', () => {
  console.log(`Port open, waiting 2 seconds for Arduino to initialize...`);
  
  // Wait 2 seconds for Arduino reset
  setTimeout(() => {
    console.log(`Sending color: ${color}`);
    port.write(color + '\n', (err) => {
      if (err) {
        console.error('Error sending to Arduino:', err);
        process.exit(1);
      } else {
        console.log(`Color "${color}" sent successfully!`);
        process.exit(0); // exit after sending
      }
    });
  }, 3000);
});
