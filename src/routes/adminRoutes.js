const express = require('express');
const { requireAdmin } = require('../middleware/requireAdmin');
const {
  getVerifiedPlayers,
  createTestDeposit,
} = require('../services/playerClient');

const router = express.Router();
router.use(requireAdmin);

router.get('/me', (req, res) => {
  res.json({ authorized: true });
});

router.get('/players', async (_req, res, next) => {
  try {
    res.json(await getVerifiedPlayers());
  } catch (error) {
    next(error);
  }
});

router.post('/test-deposits', async (req, res, next) => {
  try {
    const { telegramId, amount, requestId } = req.body || {};
    if (typeof telegramId !== 'string' || !/^\d{1,20}$/.test(telegramId) ||
        !Number.isInteger(amount) || amount < 1 || amount > 10000 ||
        typeof requestId !== 'string' ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(requestId)) {
      return res.status(400).json({ error: 'Select a registered player and enter a whole-number amount from 1 to 10000 Birr.' });
    }

    res.json(await createTestDeposit({
      telegramId,
      amount,
      adminTelegramId: req.admin.telegramId,
      idempotencyKey: `admin-test-deposit:${req.admin.telegramId}:${requestId}`,
    }));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
