// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = 'resources.json';

function readResources() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(DATA_FILE)); } catch (e) { return []; }
}

function writeResources(resources) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(resources, null, 2));
}

// GET all resources
app.get('/resources', (req, res) => {
  const resources = readResources();
  res.json(resources);
});

// POST new resource
// Expected body: { title, type, tags (array), link, content, uploadedAt }
app.post('/resources', (req, res) => {
  const { title, type, tags = [], link = null, content = null, uploadedAt } = req.body;
  if (!title || !type) return res.status(400).json({ error: 'Missing title or type' });

  const resources = readResources();
  const newResource = {
    id: Date.now(),
    title,
    type,
    tags,
    link,
    content,
    uploadedAt: uploadedAt || new Date().toISOString()
  };
  resources.push(newResource);
  writeResources(resources);
  res.json({ success: true, resource: newResource });
});

// GET related resources by id (matching any tag)
app.get('/resources/:id/related', (req, res) => {
  const resources = readResources();
  const resource = resources.find(r => r.id == req.params.id);
  if (!resource) return res.status(404).json({ error: 'Resource not found' });
  if (!resource.tags || resource.tags.length === 0) {
    return res.json([]);
  }
  const related = resources.filter(r => r.id != resource.id && r.tags && r.tags.some(tag => resource.tags.includes(tag)));
  res.json(related);
});

// Optional: delete all (dev only) - uncomment if needed
// app.delete('/resources', (req, res) => { writeResources([]); res.json({ ok: true }); });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
