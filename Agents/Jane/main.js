const { spawn } = require("child_process");
const path = require("path");

function runScript(scriptName) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, scriptName);
    const child = spawn("node", [scriptPath], { stdio: "inherit" });

    child.on("exit", (code) => {
      console.log(`${scriptName} exited with code ${code}.`);
      resolve(code);
    });

    child.on("error", (err) => {
      console.error(`${scriptName} error: ${err.message}`);
      reject(err);
    });

    process.on("SIGINT", () => child.kill("SIGINT"));
    process.on("SIGTERM", () => child.kill("SIGTERM"));
  });
}

(async () => {
  try {
    await runScript("jane.js");   // 👈 run Jane FIRST
    await runScript("ignore.js"); // 👈 then send Enter
    console.log("All scripts completed. Exiting main.js.");
    process.exit(0);
  } catch (err) {
    console.error("Main error:", err.message);
    process.exit(1);
  }
})();
