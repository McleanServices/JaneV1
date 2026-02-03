const express = require("express");
const { execFile } = require("child_process");
const path = require("path");
const multer = require('multer');
const fs = require('fs');

const app = express();
app.use(express.json()); // to parse JSON bodies

// POST endpoint to send a message
app.post("/send-message/stweart", (req, res) => {
  const { message, webhookUrl } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // Path to your existing send-text.js
  const scriptPath = path.join(__dirname, "send-text.js");

  // Call send-text.js with the message and optional webhookUrl as arguments
  const args = [scriptPath, message];
  if (webhookUrl) args.push(webhookUrl);

  execFile("node", args, (err, stdout, stderr) => {
    if (err) {
      console.error("❌ Failed to execute stweart.js:", err.message);
      return res.status(500).json({ error: "Failed to send text" });
    }

    console.log("✅ send-text.js output:", stdout);
    if (stderr) console.error("❌ send-text.js error output:", stderr);

    res.json({ success: true, message: "Message sent to tmux session" });
  });
});

app.post("/send-message/jane", (req, res) => {
  const { message, webhookUrl } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  // Path to your existing send-text.js
  const scriptPath = path.join(__dirname, "jane.js");

  // Call send-text.js with the message and optional webhookUrl as arguments
  const args = [scriptPath, message];
  if (webhookUrl) args.push(webhookUrl);

  execFile("node", args, (err, stdout, stderr) => {
    if (err) {
      console.error("❌ Failed to execute stweart.js:", err.message);
      return res.status(500).json({ error: "Failed to send text" });
    }

    console.log("✅ send-text.js output:", stdout);
    if (stderr) console.error("❌ send-text.js error output:", stderr);

    res.json({ success: true, message: "Message sent to tmux session" });
  });
});


// Ensure /Prompts directory exists
const uploadDir = path.join(__dirname, 'Prompts');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configure Multer storage and file filter
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Save file with original name
        cb(null, file.originalname);
    }
});

// Accept only .md files
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'text/markdown' || file.originalname.endsWith('.md')) {
        cb(null, true);
    } else {
        cb(new Error('Only .md files are allowed!'), false);
    }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

// REST API endpoint for uploading a single Markdown file
app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded or invalid file type.' });
    }
    res.json({ message: 'File uploaded successfully!', filename: req.file.originalname });
});

const PORT = 3000 || process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
