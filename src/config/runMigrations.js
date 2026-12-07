const fs = require('fs');
const path = require('path');
const pool = require('./database');

async function runMigrations() {
  const migrationPath = path.join(__dirname, '../../migration/001_init.sql');
  const sql = fs.readFileSync(migrationPath, 'utf8');
  await pool.query(sql);
  console.log('Database migrations executed successfully.');
}

module.exports = runMigrations;