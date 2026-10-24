import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { initializeDatabase, getDbStatus } from './db/connection.js';
import authRoutes from './routes/auth.js';
import athleteRoutes from './routes/athlete.js';
import quizRoutes from './routes/quizzes.js';
import gameRoutes from './routes/games.js';
import scannerRoutes from './routes/scanner.js';
import substanceRoutes from './routes/substances.js';
import leaderboardRoutes from './routes/leaderboard.js';
import coachRoutes from './routes/coach.js';
import adminRoutes from './routes/admin.js';
import aiRoutes from './routes/ai.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'PlayClean Backend API',
    version: '1.0.0',
    database: getDbStatus(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/athlete', athleteRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/scanner', scannerRoutes);
app.use('/api/substances', substanceRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/coach', coachRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'An unexpected internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize database adapter on startup when executed directly
const isMainModule = process.argv[1] && (
  process.argv[1].endsWith('server.js') || 
  process.argv[1].endsWith('server')
);

import os from 'os';

function getLocalIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

if (isMainModule && process.env.NODE_ENV !== 'test') {
  initializeDatabase().then((dbState) => {
    app.listen(PORT, '0.0.0.0', () => {
      const localIp = getLocalIp();
      console.log(`====================================================`);
      console.log(`🟢 PlayClean Backend API running on:`);
      console.log(`   ➜ Local:   http://localhost:${PORT}`);
      console.log(`   ➜ Network: http://${localIp}:${PORT}`);
      console.log(`📦 Database Mode: [${dbState.driver.toUpperCase()}] ${dbState.connected ? `(Connected to ${dbState.database} on ${dbState.host}:${dbState.port})` : '(In-Memory Fallback)'}`);
      console.log(`🤖 AI Service Target: ${process.env.AI_SERVICE_URL || 'http://localhost:8000'}`);
      console.log(`====================================================`);
    });
  }).catch((err) => {
    console.error(`🚨 Fatal Database Startup Failure: ${err.message}`);
    process.exit(1);
  });
}

export default app;
export { app };

// Triggering a restart
