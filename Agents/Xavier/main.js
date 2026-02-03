const { spawn } = require("child_process");
const path = require("path");

// Run xavier.js using Node with correct working directory
const xavierPath = path.join(__dirname, "xavier.js");
const child = spawn("node", [xavierPath], { 
  stdio: "inherit",
  cwd: __dirname 
});

// Listen for exit
child.on("exit", (code) => {
  console.log(`Worker exited with code ${code}. Main exiting now.`);
  process.exit(code); // exit main.js with the same code
});
