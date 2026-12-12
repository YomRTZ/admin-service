const express = require('express');
const runMigrations = require('./config/runMigrations');
const adminRoutes = require('./routes/adminRoutes');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
app.use(express.json({ limit: '32kb' }));

const PORT = process.env.PORT || 3004;
const allowedOrigins = [...new Set([
  ...(process.env.WEB_APP_ORIGIN || '').split(','),
  'http://localhost:5173',
].map((value) => {
  try {
    return new URL(value.trim()).origin;
  } catch {
    return '';
  }
}).filter(Boolean))];

app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin && allowedOrigins.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Content-Type, X-Telegram-Init-Data');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(origin && !allowedOrigins.includes(origin) ? 403 : 204);
  }
  next();
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/admin', adminRoutes);
app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  if (status === 500) console.error('[admin-service] Request error:', error);
  res.status(status).json({
    error: status === 500 ? 'Internal admin-service error.' : error.message,
  });
});

async function start() {
  if (!process.env.INTERNAL_API_KEY) {
    throw new Error('INTERNAL_API_KEY is required for internal service requests.');
  }
  if (!process.env.PLAYER_SERVICE_URL) {
    throw new Error('PLAYER_SERVICE_URL is required.');
  }
  if (process.env.ADMIN_TELEGRAM_IDS) {
    require('./middleware/requireAdmin').parseAdminTelegramIds();
  } else {
    console.warn('[admin-service] ADMIN_TELEGRAM_IDS is empty; admin access will be denied.');
  }
  await runMigrations();
  app.listen(PORT, () => console.log(`admin-service running on port ${PORT}`));
}

start().catch((err) => {
  console.error('[admin-service] Startup error:', err);
  process.exit(1);
});
