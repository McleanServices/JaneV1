const { spawn } = require("child_process");
const path = require("path");

// Get the agent name from command line arguments
const agentName = process.argv[2];

if (!agentName) {
  console.log("Usage: node index.js <agent-name>");
  console.log("Available agents: jane, xavier");
  process.exit(1);
}

// Map agent names to their main.js paths
const agents = {
  jane: path.join(__dirname, "Jane", "main.js"),
  xavier: path.join(__dirname, "Xavier", "main.js")
};

const agentPath = agents[agentName.toLowerCase()];

if (!agentPath) {
  console.error(`Unknown agent: ${agentName}`);
  console.log("Available agents: jane, xavier");
  process.exit(1);
}

// Run the agent's main.js
const child = spawn("node", [agentPath], { stdio: "inherit" });

// Listen for exit
child.on("exit", (code) => {
  process.exit(code);
});
