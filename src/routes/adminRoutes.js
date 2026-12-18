'use strict';

// adminRoutes.js — HTTP glue for the admin-service; logic lives in use-cases.

const express = require('express');
const { requireAdmin } = require('../middleware/requireAdmin');
const { listPlayers, issueTestCredit } = require('../use-cases/adminUseCases');

const router = express.Router();
router.use(requireAdmin);

// Confirms the caller is an admin.
router.get('/me', (_req, res) => res.json({ authorized: true }));

// List all verified players.
router.get('/players', async (_req, res, next) => {
  try {
    res.json(await listPlayers());
  } catch (error) {
    next(error);
  }
});

// Issue a test credit.
router.post('/test-deposits', async (req, res, next) => {
  try {
    const { telegramId, amount, requestId } = req.body || {};
    res.json(await issueTestCredit({
      telegramId,
      amount,
      requestId,
      adminTelegramId: req.admin.telegramId,
    }));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
