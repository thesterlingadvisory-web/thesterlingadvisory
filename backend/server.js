require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust first reverse proxy (Render) so req.ip and rate limiting are accurate
app.set('trust proxy', 1);

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'https://thesterlingadvisory.com',
  'https://www.thesterlingadvisory.com'
];

function getAllowedOrigins() {
  const rawOrigins = process.env.ALLOWED_ORIGINS || process.env.CORS_ORIGIN || '';
  const configured = rawOrigins
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return new Set(configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS);
}

function createCorsOptions() {
  const allowedOrigins = getAllowedOrigins();
  return {
    origin(origin, callback) {
      // Allow server-to-server / health checks with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.trim().replace(/\/+$/, '');
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      const err = new Error('Origin not allowed by CORS');
      err.statusCode = 403;
      return callback(err, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Idempotency-Key'],
    credentials: true
  };
}

app.use(cors(createCorsOptions()));
app.use(express.json({ limit: '100kb' }));

// Routes
const leadRoutes = require('./routes/leadRoutes');
const chatRoutes = require('./routes/chatRoutes');

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'TheSterlingAdvisory API is running' });
});

app.use('/api/leads', leadRoutes);
app.use('/api/contact', leadRoutes);
app.use('/api/chat', chatRoutes);

// Serve static frontend build if available
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendBuildPath));

// SPA Fallback: handle any route like /services by serving index.html
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path === '/health') return next();
  res.sendFile(path.join(frontendBuildPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send('Frontend build not found. Please run "npm run build" in the frontend directory or use the Vite dev server.');
    }
  });
});

app.use((err, req, res, next) => {
  if (err && err.statusCode === 403) {
    return res.status(403).json({ success: false, error: 'CORS policy: Origin not allowed.' });
  }
  console.error('Unhandled server error:', err?.message || 'Unknown error');
  return res.status(err?.statusCode || 500).json({ success: false, error: 'Something went wrong!' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = { app, createCorsOptions, getAllowedOrigins };
