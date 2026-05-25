const express = require('express');
const cors = require('cors');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors()); app.use(express.json());

app.get('/notes', (req, res) => {
  const items = db.prepare('SELECT * FROM notes ORDER BY created_at DESC').all();
  res.json(items);
});

app.get('/notes/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Note not found' });
  res.json(item);
});

app.post('/notes', (req, res) => {
  const vals = [req.body.title, req.body.content];
  if (!vals[0] || !vals[0].toString().trim() || !vals[1]) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const result = db.prepare('INSERT INTO notes (title, content) VALUES (?, ?)').run(vals[0], vals[1]);
  const item = db.prepare('SELECT * FROM notes WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(item);
});

app.put('/notes/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Note not found' });
  const vals = [(req.body.title !== undefined ? req.body.title : item.title), (req.body.content !== undefined ? req.body.content : item.content)];
  db.prepare("UPDATE notes SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?").run(vals[0], vals[1], req.params.id);
  const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/notes/:id', (req, res) => {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Note not found' });
  res.status(204).send();
});

app.listen(PORT, () => console.log(`notes-api running on http://localhost:${PORT}`));
