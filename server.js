const express = require('express');
const fs = require('fs');
const path = apath');
const app = express();
const port = 3001;

// Serve static PDF files
app.use('/pdfs', express.static(path.join(__dirname, 'public/pdfs')));

// API endpoint to get the list of PDFs
app.get('/api/pdfs', (req, res) => {
  const pdfDirectory = path.join(__dirname, 'public/pdfs');
  fs.readdir(pdfDirectory, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read PDF directory' });
    }
    const pdfFiles = files.filter(file => file.endsWith('.pdf'));
    res.json(pdfFiles);
  });
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});