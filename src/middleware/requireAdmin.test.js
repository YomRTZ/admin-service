const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAdminTelegramIds } = require('./requireAdmin');

test('parses a comma-separated allowlist of numeric Telegram IDs', () => {
  assert.deepEqual(
    [...parseAdminTelegramIds(' 123456,987654 ')],
    ['123456', '987654']
  );
});

test('returns an empty allowlist when admin access is not configured', () => {
  assert.equal(parseAdminTelegramIds('').size, 0);
});

test('rejects malformed administrator IDs instead of partially accepting the list', () => {
  assert.throws(
    () => parseAdminTelegramIds('123456,not-a-telegram-id'),
    /ADMIN_TELEGRAM_IDS must be/
  );
});
