/**
 * ============================================
 * DEMO TODO APP - Express.js Backend
 * ============================================
 *
 * A simple REST API for testing purposes.
 * This demonstrates a real-world scenario where you have
 * both API endpoints and a web UI to test.
 *
 * ENDPOINTS:
 * ----------
 * GET    /api/todos      - Get all todos
 * GET    /api/todos/:id  - Get single todo
 * POST   /api/todos      - Create new todo
 * PUT    /api/todos/:id  - Update todo (full)
 * PATCH  /api/todos/:id  - Update todo (partial)
 * DELETE /api/todos/:id  - Delete todo
 *
 * START THE SERVER:
 * -----------------
 * npm run demo:start
 *
 * Then open: http://localhost:3000
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// IN-MEMORY DATABASE
// ============================================
// In a real app, this would be a database.
// For testing purposes, in-memory is perfect because:
// 1. Fast - no database setup needed
// 2. Isolated - each server restart = clean state
// 3. Simple - easy to understand

let todos = [
  { id: 1, title: 'Learn Playwright', completed: false, createdAt: new Date().toISOString() },
  { id: 2, title: 'Write API tests', completed: false, createdAt: new Date().toISOString() },
  { id: 3, title: 'Master automation', completed: true, createdAt: new Date().toISOString() },
];

let nextId = 4;

// Helper to find todo by ID
const findTodo = (id) => todos.find((t) => t.id === parseInt(id));
const findTodoIndex = (id) => todos.findIndex((t) => t.id === parseInt(id));

// ============================================
// TRIAGE BENCH: injected faults (off unless the env var is set)
// Used by triage-bench/ to create failures with known causes.
// ============================================
const FAULT = (name) => process.env[name] === '1';

// ============================================
// API ROUTES
// ============================================

/**
 * GET /api/todos
 * Returns all todos
 */
app.get('/api/todos', (req, res) => {
  console.log(`[API] GET /api/todos - returning ${todos.length} todos`);

  // Support filtering by completed status
  const { completed } = req.query;
  let result = todos;

  if (completed !== undefined && !FAULT('BUG_FILTER_IGNORED')) {
    const isCompleted = completed === 'true';
    result = todos.filter((t) => t.completed === isCompleted);
  }

  res.json(result);
});

/**
 * GET /api/todos/:id
 * Returns single todo by ID
 */
app.get('/api/todos/:id', (req, res) => {
  const todo = findTodo(req.params.id);

  if (!todo) {
    console.log(`[API] GET /api/todos/${req.params.id} - NOT FOUND`);
    return res.status(404).json({ error: 'Todo not found' });
  }

  console.log(`[API] GET /api/todos/${req.params.id} - found: "${todo.title}"`);
  res.json(todo);
});

/**
 * POST /api/todos
 * Creates a new todo
 */
app.post('/api/todos', (req, res) => {
  const { title, completed = false } = req.body;

  // Validation
  if (!title || title.trim() === '') {
    console.log('[API] POST /api/todos - VALIDATION ERROR: title required');
    return res.status(400).json({ error: 'Title is required' });
  }

  const newTodo = {
    id: nextId++,
    title: FAULT('BUG_LOWERCASE_TITLES') ? title.trim().toLowerCase() : title.trim(),
    completed: Boolean(completed),
    createdAt: new Date().toISOString(),
  };

  todos.push(newTodo);

  console.log(`[API] POST /api/todos - created: "${newTodo.title}" (ID: ${newTodo.id})`);
  res.status(201).json(newTodo);
});

/**
 * PUT /api/todos/:id
 * Full update of a todo (replaces all fields)
 */
app.put('/api/todos/:id', (req, res) => {
  const index = findTodoIndex(req.params.id);

  if (index === -1) {
    console.log(`[API] PUT /api/todos/${req.params.id} - NOT FOUND`);
    return res.status(404).json({ error: 'Todo not found' });
  }

  const { title, completed } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const updatedTodo = {
    ...todos[index],
    title: title.trim(),
    completed: Boolean(completed),
    updatedAt: new Date().toISOString(),
  };

  todos[index] = updatedTodo;

  console.log(`[API] PUT /api/todos/${req.params.id} - updated: "${updatedTodo.title}"`);
  res.json(updatedTodo);
});

/**
 * PATCH /api/todos/:id
 * Partial update of a todo (only specified fields)
 */
app.patch('/api/todos/:id', (req, res) => {
  const index = findTodoIndex(req.params.id);

  if (index === -1) {
    console.log(`[API] PATCH /api/todos/${req.params.id} - NOT FOUND`);
    return res.status(404).json({ error: 'Todo not found' });
  }

  const updates = {};

  if (req.body.title !== undefined) {
    if (req.body.title.trim() === '') {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }
    updates.title = req.body.title.trim();
  }

  if (req.body.completed !== undefined) {
    updates.completed = Boolean(req.body.completed);
  }

  const updatedTodo = {
    ...todos[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  todos[index] = updatedTodo;

  console.log(`[API] PATCH /api/todos/${req.params.id} - patched: "${updatedTodo.title}"`);
  res.json(updatedTodo);
});

/**
 * DELETE /api/todos/:id
 * Deletes a todo
 */
app.delete('/api/todos/:id', (req, res) => {
  const index = findTodoIndex(req.params.id);

  if (index === -1) {
    console.log(`[API] DELETE /api/todos/${req.params.id} - NOT FOUND`);
    return res.status(404).json({ error: 'Todo not found' });
  }

  const deleted = FAULT('BUG_DELETE_NOOP') ? todos[index] : todos.splice(index, 1)[0];

  console.log(`[API] DELETE /api/todos/${req.params.id} - deleted: "${deleted.title}"`);
  res.json({ message: 'Todo deleted', todo: deleted });
});

/**
 * DELETE /api/todos
 * Deletes all todos (useful for test cleanup)
 */
app.delete('/api/todos', (req, res) => {
  const count = todos.length;
  todos = [];
  nextId = 1;

  console.log(`[API] DELETE /api/todos - deleted all ${count} todos`);
  res.json({ message: `Deleted ${count} todos` });
});

/**
 * POST /api/todos/reset
 * Resets todos to initial state (useful for tests)
 */
app.post('/api/todos/reset', (req, res) => {
  todos = [
    { id: 1, title: 'Learn Playwright', completed: false, createdAt: new Date().toISOString() },
    { id: 2, title: 'Write API tests', completed: false, createdAt: new Date().toISOString() },
    { id: 3, title: 'Master automation', completed: true, createdAt: new Date().toISOString() },
  ];
  nextId = 4;

  console.log('[API] POST /api/todos/reset - reset to initial state');
  res.json({ message: 'Todos reset to initial state', todos });
});

// ============================================
// SERVE FRONTEND
// ============================================

// Stats service: the first request after start is slow (cold cache) when STATS_COLD_START_MS is set.
let statsRequests = 0;
app.get('/api/stats', async (req, res) => {
  statsRequests++;
  const cold = Number(process.env.STATS_COLD_START_MS || 0);
  if (statsRequests === 1 && cold) await new Promise((r) => setTimeout(r, cold));
  const completed = todos.filter((t) => t.completed).length;
  res.json({ total: todos.length, completed, active: todos.length - completed });
});

// Reports need the reporting database; SIMULATE_DB_DOWN mimics it being unreachable.
app.get('/api/reports/monthly', (req, res) => {
  if (FAULT('SIMULATE_DB_DOWN')) {
    return res.status(503).json({ error: 'reporting database unavailable: connect ECONNREFUSED 10.0.0.5:5432' });
  }
  res.json({ month: new Date().toISOString().slice(0, 7), created: todos.length });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('');
  console.log('============================================');
  console.log('  TODO APP - Demo Server for API Testing');
  console.log('============================================');
  console.log('');
  console.log(`  Web UI:  http://localhost:${PORT}`);
  console.log(`  API:     http://localhost:${PORT}/api/todos`);
  console.log('');
  console.log('  Endpoints:');
  console.log('    GET    /api/todos      - List all todos');
  console.log('    GET    /api/todos/:id  - Get single todo');
  console.log('    POST   /api/todos      - Create todo');
  console.log('    PUT    /api/todos/:id  - Update todo (full)');
  console.log('    PATCH  /api/todos/:id  - Update todo (partial)');
  console.log('    DELETE /api/todos/:id  - Delete todo');
  console.log('    DELETE /api/todos      - Delete all todos');
  console.log('    POST   /api/todos/reset - Reset to initial state');
  console.log('');
  console.log('  Press Ctrl+C to stop');
  console.log('============================================');
  console.log('');
});

module.exports = app;
