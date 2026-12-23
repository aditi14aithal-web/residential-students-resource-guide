const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5001;
const STATE_FILE = path.join(__dirname, 'data', 'state.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'data/state.json' });
});

app.get('/api/state', (req, res) => {
  if (!fs.existsSync(STATE_FILE)) return res.json(null);
  res.json(JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')));
});

app.put('/api/state', (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ error: 'State must be a JSON object.' });
  }
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(req.body, null, 2));
  res.json({ saved: true });
});

const distDirectory = path.join(__dirname, '..', 'dist');
app.use(express.static(distDirectory));
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    res.sendFile(path.join(distDirectory, 'index.html'));
    return;
  }
  next();
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));