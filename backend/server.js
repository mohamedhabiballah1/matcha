require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');
const db = require('./config/db');
const { socketHandler } = require('./sockets/index');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const browseRoutes = require('./routes/browse');
const searchRoutes = require('./routes/search');
const interactionRoutes = require('./routes/interaction');
const chatRoutes = require('./routes/chat');
const notificationRoutes = require('./routes/notification');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check route
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT NOW()');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database connection failed' });
  }
});

// Auth routes
app.use('/api/auth', authRoutes);

// Profile routes
app.use('/api/profile', profileRoutes);

// Browse routes
app.use('/api/browse', browseRoutes);

// Search routes
app.use('/api/search', searchRoutes);

// Interaction routes
app.use('/api/interactions', interactionRoutes);

// Chat routes
app.use('/api/chat', chatRoutes);

// Notification routes
app.use('/api/notifications', notificationRoutes);

// Make io accessible to routes
app.set('io', io);

// Socket.IO connection handler
socketHandler(io);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File too large. Maximum size is 5MB' });
  }
  
  res.status(err.status || 500).json({ 
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message 
  });
});

// Start server
// Render assigns its own PORT and expects the app to listen on exactly
// that; local Docker Compose has no such var, so BACKEND_PORT (fixed at
// 3000, matching the compose port mapping) is the fallback there.
const PORT = process.env.PORT || process.env.BACKEND_PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app, server, io };
