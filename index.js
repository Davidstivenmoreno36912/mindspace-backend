// MindSpace backend (no DB) - stores ideas in ideas.json
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'ideas.json');

function readData(){
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return { ideas: [] };
  }
}

function writeData(data){
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Pre-seed if empty
let db = readData();
if(!db.ideas || db.ideas.length === 0){
  db.ideas = [
    { id: nanoid(), author: "Alex", title: "Interfaz neón", text: "Diseñar UI con colores fluorescentes y fondo oscuro.", color: "#00FFF0", x: 0, y: 1.2, z: -2 },
    { id: nanoid(), author: "María", title: "Visualizar datos", text: "Mostrar métricas en esferas 3D interactivas.", color: "#FF00FF", x: -1.5, y: 0.5, z: -1 },
    { id: nanoid(), author: "Sam", title: "Animaciones suaves", text: "Transiciones con easing y partículas sutiles.", color: "#7CFF00", x: 1.6, y: -0.3, z: -1.8 },
    { id: nanoid(), author: "Lina", title: "Compartir ideas", text: "Permitir compartir configuraciones (export JSON).", color: "#FFD300", x: 0.6, y: 0.9, z: -0.5 }
  ];
  writeData(db);
}

// GET /ideas
app.get('/ideas', (req, res) => {
  const data = readData();
  res.json(data.ideas);
});

// POST /ideas
app.post('/ideas', (req, res) => {
  const { title, text, author, color, x, y, z } = req.body;
  if(!title || !text) return res.status(400).json({ error: 'title and text required' });
  const idea = { id: nanoid(), title, text, author: author || 'Anon', color: color || '#00FFFF', x: x || (Math.random()*4-2), y: y || (Math.random()*2-1), z: z || (Math.random()*-3) };
  const data = readData();
  data.ideas.push(idea);
  writeData(data);
  res.status(201).json(idea);
});

// DELETE /ideas/:id
app.delete('/ideas/:id', (req, res) => {
  const id = req.params.id;
  const data = readData();
  const idx = data.ideas.findIndex(i => i.id === id);
  if(idx === -1) return res.status(404).json({ error: 'not found' });
  const removed = data.ideas.splice(idx,1)[0];
  writeData(data);
  res.json(removed);
});

// Simple health
app.get('/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('MindSpace backend listening on port', port));
