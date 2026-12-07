const express = require('express');
const runMigrations = require('./config/runMigrations');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3004;

async function start() {
  await runMigrations();
  app.listen(PORT, () => console.log(`admin-service running on port ${PORT}`));
}

start().catch((err) => {
  console.error('[admin-service] Startup error:', err);
  process.exit(1);
});
