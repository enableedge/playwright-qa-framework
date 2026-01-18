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
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// SESSION MANAGEMENT
// ============================================
// Simple session store for demo (in production, use Redis/DB)
const sessions = new Map();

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

// ============================================
// USER DATABASE (for login testing)
// ============================================
const users = [
  {
    id: 1,
    email: 'valid@example.com',
    password: 'SecurePass123!',
    name: 'Valid User',
  },
  {
    id: 2,
    email: 'john.doe@test.com',
    password: 'JohnPass456!',
    name: 'John Doe',
  },
  {
    id: 3,
    email: 'admin@test.com',
    password: 'AdminPass789!',
    name: 'Admin User',
  },
];

// Helper to find todo by ID
const findTodo = (id) => todos.find((t) => t.id === parseInt(id));
const findTodoIndex = (id) => todos.findIndex((t) => t.id === parseInt(id));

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

  if (completed !== undefined) {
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
    title: title.trim(),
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

  const deleted = todos.splice(index, 1)[0];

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
// AUTHENTICATION ROUTES
// ============================================

/**
 * POST /api/auth/login
 * Authenticates a user and sets session cookie
 */
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  console.log(`[AUTH] Login attempt for: ${email || '(empty)'}`);

  // Validate email
  if (!email || email.trim() === '') {
    console.log('[AUTH] Login FAILED - email required');
    return res.status(400).json({ error: 'Email is required' });
  }

  // Validate password
  if (!password || password === '') {
    console.log('[AUTH] Login FAILED - password required');
    return res.status(400).json({ error: 'Password is required' });
  }

  // Check for SQL injection patterns (for demo purposes)
  if (email.includes("'") || email.includes('--') || email.includes(';')) {
    console.log('[AUTH] Login FAILED - invalid characters detected');
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Check password minimum length
  if (password.length < 6) {
    console.log('[AUTH] Login FAILED - password too short');
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  // Find user (case-insensitive email)
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (!user) {
    console.log(`[AUTH] Login FAILED - user not found: ${email}`);
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Check password
  if (user.password !== password) {
    console.log(`[AUTH] Login FAILED - wrong password for: ${email}`);
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Create session
  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  sessions.set(sessionId, {
    userId: user.id,
    email: user.email,
    name: user.name,
    createdAt: new Date().toISOString(),
  });

  // Set session cookie (expires in 1 hour)
  res.cookie('session_id', sessionId, {
    httpOnly: true,
    maxAge: 60 * 60 * 1000, // 1 hour
    sameSite: 'lax',
  });

  // Success!
  console.log(`[AUTH] Login SUCCESS - ${user.name} (${user.email}) - Session: ${sessionId}`);
  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
});

/**
 * POST /api/auth/logout
 * Clears session
 */
app.post('/api/auth/logout', (req, res) => {
  const sessionId = req.cookies.session_id;

  if (sessionId) {
    sessions.delete(sessionId);
    console.log(`[AUTH] Logout - Session cleared: ${sessionId}`);
  }

  res.clearCookie('session_id');
  res.json({ message: 'Logged out successfully' });
});

/**
 * GET /api/auth/me
 * Get current user from session
 */
app.get('/api/auth/me', (req, res) => {
  const sessionId = req.cookies.session_id;

  if (!sessionId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const session = sessions.get(sessionId);

  if (!session) {
    res.clearCookie('session_id');
    return res.status(401).json({ error: 'Session expired' });
  }

  console.log(`[AUTH] Session valid for: ${session.name}`);
  res.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      name: session.name,
    },
  });
});

/**
 * GET /api/auth/users
 * Returns list of valid users (for testing purposes only!)
 */
app.get('/api/auth/users', (req, res) => {
  // Return users without passwords
  const safeUsers = users.map(({ password, ...user }) => user);
  res.json(safeUsers);
});

// ============================================
// UPI PAYMENT ROUTES (Day 8: Mobile Testing)
// ============================================

/**
 * Mock UPI Payment System
 * -----------------------
 * Simulates real UPI payment flow for testing:
 * 1. Initiate payment (get transaction ID)
 * 2. Enter UPI PIN
 * 3. Verify and complete payment
 *
 * MOCK UPI IDs (for testing different scenarios):
 * - success@upi    → Payment succeeds
 * - failure@upi    → Payment fails
 * - timeout@upi    → Payment times out
 * - pending@upi    → Payment stays pending
 * - Any other @upi → Random success/failure
 */

// In-memory payment storage
const payments = new Map();
let paymentIdCounter = 1000;

/**
 * POST /api/payment/initiate
 * Start a new UPI payment
 */
app.post('/api/payment/initiate', (req, res) => {
  const { amount, upiId, description } = req.body;

  console.log(`[UPI] Payment initiation: ₹${amount} to ${upiId}`);

  // Validation
  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid amount is required' });
  }

  if (amount > 100000) {
    return res.status(400).json({ error: 'Amount exceeds UPI limit (₹1,00,000)' });
  }

  if (!upiId || !upiId.includes('@')) {
    return res.status(400).json({ error: 'Valid UPI ID required (e.g., name@upi)' });
  }

  // Generate transaction ID
  const txnId = `TXN${Date.now()}${paymentIdCounter++}`;

  // Store payment
  const payment = {
    txnId,
    amount: parseFloat(amount),
    upiId: upiId.toLowerCase(),
    description: description || 'Payment',
    status: 'initiated',
    createdAt: new Date().toISOString(),
    attempts: 0,
  };

  payments.set(txnId, payment);

  console.log(`[UPI] Transaction created: ${txnId}`);

  res.status(201).json({
    success: true,
    txnId,
    amount: payment.amount,
    upiId: payment.upiId,
    status: 'initiated',
    message: 'Enter UPI PIN to complete payment',
  });
});

/**
 * POST /api/payment/verify
 * Verify UPI PIN and complete payment
 */
app.post('/api/payment/verify', async (req, res) => {
  const { txnId, pin } = req.body;

  console.log(`[UPI] PIN verification for: ${txnId}`);

  // Validation
  if (!txnId) {
    return res.status(400).json({ error: 'Transaction ID required' });
  }

  if (!pin || pin.length < 4 || pin.length > 6) {
    return res.status(400).json({ error: 'Valid UPI PIN required (4-6 digits)' });
  }

  // Find payment
  const payment = payments.get(txnId);

  if (!payment) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  if (payment.status === 'success') {
    return res.status(400).json({ error: 'Payment already completed' });
  }

  if (payment.status === 'failed') {
    return res.status(400).json({ error: 'Payment already failed' });
  }

  payment.attempts++;

  // Check PIN (mock validation - any 4-6 digit PIN works except '0000')
  if (pin === '0000' || pin === '000000') {
    payment.status = 'failed';
    payment.failureReason = 'Invalid UPI PIN';
    console.log(`[UPI] Payment failed - Invalid PIN: ${txnId}`);
    return res.status(401).json({
      success: false,
      txnId,
      status: 'failed',
      error: 'Invalid UPI PIN',
    });
  }

  // Simulate processing delay (realistic UPI experience)
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Determine outcome based on UPI ID
  const upiId = payment.upiId;
  let outcome;

  if (upiId.startsWith('success@')) {
    outcome = 'success';
  } else if (upiId.startsWith('failure@')) {
    outcome = 'failed';
  } else if (upiId.startsWith('timeout@')) {
    outcome = 'timeout';
  } else if (upiId.startsWith('pending@')) {
    outcome = 'pending';
  } else {
    // Random outcome for other UPI IDs (80% success)
    outcome = Math.random() > 0.2 ? 'success' : 'failed';
  }

  // Handle timeout scenario
  if (outcome === 'timeout') {
    payment.status = 'timeout';
    console.log(`[UPI] Payment timeout: ${txnId}`);
    return res.status(408).json({
      success: false,
      txnId,
      status: 'timeout',
      error: 'Payment request timed out. Please try again.',
    });
  }

  // Handle pending scenario
  if (outcome === 'pending') {
    payment.status = 'pending';
    console.log(`[UPI] Payment pending: ${txnId}`);
    return res.json({
      success: false,
      txnId,
      status: 'pending',
      message: 'Payment is being processed. Check status after some time.',
    });
  }

  // Handle success/failure
  if (outcome === 'success') {
    payment.status = 'success';
    payment.completedAt = new Date().toISOString();
    payment.referenceId = `UPI${Date.now()}`;

    console.log(`[UPI] Payment SUCCESS: ${txnId} - ₹${payment.amount}`);

    return res.json({
      success: true,
      txnId,
      status: 'success',
      amount: payment.amount,
      referenceId: payment.referenceId,
      message: `₹${payment.amount} paid successfully to ${payment.upiId}`,
    });
  } else {
    payment.status = 'failed';
    payment.failureReason = 'Transaction declined by bank';

    console.log(`[UPI] Payment FAILED: ${txnId}`);

    return res.status(402).json({
      success: false,
      txnId,
      status: 'failed',
      error: 'Transaction declined by bank',
    });
  }
});

/**
 * GET /api/payment/status/:txnId
 * Check payment status
 */
app.get('/api/payment/status/:txnId', (req, res) => {
  const { txnId } = req.params;

  const payment = payments.get(txnId);

  if (!payment) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  console.log(`[UPI] Status check: ${txnId} = ${payment.status}`);

  res.json({
    txnId: payment.txnId,
    amount: payment.amount,
    upiId: payment.upiId,
    status: payment.status,
    referenceId: payment.referenceId || null,
    createdAt: payment.createdAt,
    completedAt: payment.completedAt || null,
  });
});

/**
 * POST /api/payment/reset
 * Clear all payments (for testing)
 */
app.post('/api/payment/reset', (req, res) => {
  const count = payments.size;
  payments.clear();
  paymentIdCounter = 1000;

  console.log(`[UPI] Reset: Cleared ${count} payments`);
  res.json({ message: `Cleared ${count} payments` });
});

// ============================================
// SERVE FRONTEND
// ============================================

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/payment', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'payment.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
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
  console.log('  Pages:');
  console.log(`    Login: http://localhost:${PORT}/login`);
  console.log(`    Todos: http://localhost:${PORT}`);
  console.log('');
  console.log('  Auth Endpoints:');
  console.log('    POST   /api/auth/login - Login with email/password');
  console.log('    GET    /api/auth/users - List valid users (testing)');
  console.log('');
  console.log('  Todo Endpoints:');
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
