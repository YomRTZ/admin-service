const { resolvePlayer } = require('../services/playerClient');

function parseAdminTelegramIds(value = process.env.ADMIN_TELEGRAM_IDS) {
  if (typeof value !== 'string' || !value.trim()) return new Set();

  const ids = value.split(',').map((id) => id.trim());
  if (ids.some((id) => !/^\d{1,20}$/.test(id))) {
    throw new Error('ADMIN_TELEGRAM_IDS must be a comma-separated list of numeric Telegram IDs.');
  }
  return new Set(ids);
}

async function requireAdmin(req, res, next) {
  let allowedIds;
  try {
    allowedIds = parseAdminTelegramIds();
  } catch (error) {
    return next(error);
  }
  if (!allowedIds.size) {
    return res.status(503).json({ error: 'Admin access is not configured.' });
  }

  const initData = req.get('X-Telegram-Init-Data');
  if (!initData) {
    return res.status(401).json({ error: 'Open the admin area from the authenticated Telegram Mini App.' });
  }

  try {
    const player = await resolvePlayer(initData);
    if (!allowedIds.has(String(player.telegramId))) {
      return res.status(403).json({ error: 'This Telegram account is not authorized to use the admin area.' });
    }
    req.admin = { telegramId: String(player.telegramId) };
    next();
  } catch (error) {
    if (error.status === 401) {
      return res.status(401).json({ error: 'Telegram authentication failed.' });
    }
    next(error);
  }
}

module.exports = { requireAdmin, parseAdminTelegramIds };
