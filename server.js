// server.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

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

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
