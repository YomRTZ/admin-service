'use strict';

// adminUseCases.js — admin-service business logic; player calls go through playerClient.

const { getVerifiedPlayers, createTestDeposit } = require('../services/playerClient');

const UUID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const MAX_TEST_DEPOSIT = 10_000;

function validateTestDepositInput({ telegramId, amount, requestId }) {
  if (typeof telegramId !== 'string' || !/^\d{1,20}$/.test(telegramId)) return false;
  if (!Number.isInteger(amount) || amount < 1 || amount > MAX_TEST_DEPOSIT) return false;
  if (typeof requestId !== 'string' || !UUID_RE.test(requestId)) return false;
  return true;
}

// List all verified, non-banned players for the wallet-credit UI.
async function listPlayers() {
  return getVerifiedPlayers();
}

// Issue a test credit to a player on behalf of an admin.
async function issueTestCredit({ telegramId, amount, requestId, adminTelegramId }) {
  if (!validateTestDepositInput({ telegramId, amount, requestId })) {
    const error = new Error(
      'Select a registered player and enter a whole-number amount from 1 to 10 000 Birr.'
    );
    error.status = 400;
    throw error;
  }

  return createTestDeposit({
    telegramId,
    amount,
    adminTelegramId,
    idempotencyKey: `admin-test-deposit:${adminTelegramId}:${requestId}`,
  });
}

module.exports = { listPlayers, issueTestCredit };
