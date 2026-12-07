const PLAYER_SERVICE_URL = process.env.PLAYER_SERVICE_URL;
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;

async function playerServiceRequest(path, { method = 'GET', body } = {}) {
  const headers = { 'X-Internal-Api-Key': INTERNAL_API_KEY };
  const options = {
    method,
    headers,
    signal: AbortSignal.timeout(5000),
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${PLAYER_SERVICE_URL.replace(/\/+$/, '')}${path}`, options);
  } catch (cause) {
    const error = new Error('The player service is unavailable.');
    error.status = 503;
    error.cause = cause;
    throw error;
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || `The player service returned ${response.status}.`);
    error.status = response.status >= 500 ? 503 : response.status;
    throw error;
  }
  return result;
}

function resolvePlayer(initData) {
  return playerServiceRequest('/internal/players/resolve', {
    method: 'POST',
    body: { initData },
  });
}

function getVerifiedPlayers() {
  return playerServiceRequest('/internal/admin/players');
}

function createTestDeposit({ telegramId, amount, adminTelegramId, idempotencyKey }) {
  return playerServiceRequest('/internal/admin/wallet/test-deposits', {
    method: 'POST',
    body: { telegramId, amount, adminTelegramId, idempotencyKey },
  });
}

module.exports = { resolvePlayer, getVerifiedPlayers, createTestDeposit };
