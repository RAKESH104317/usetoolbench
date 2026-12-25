const crypto = require('node:crypto');

// A shared public-IP key makes browsers on the same Wi-Fi consume one daily allowance.
// The raw IP is never stored; only this keyed digest is persisted.
function createPdfQuotaKey(clientIp, secret) {
  if (typeof clientIp !== 'string' || !clientIp.trim()) throw new TypeError('A client IP is required');
  if (typeof secret !== 'string' || !secret) throw new TypeError('A quota secret is required');
  return crypto.createHmac('sha256', secret).update('pdf-ip:' + clientIp).digest('hex');
}

module.exports = { createPdfQuotaKey };
