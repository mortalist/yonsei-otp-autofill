// RFC 6238 TOTP (SHA-1, 30초, 6자리)
function decodeBase32(text) {
  const clean = text.replace(/\s+/g, '').replace(/=+$/, '').toUpperCase();
  if (!/^[A-Z2-7]{16,}$/.test(clean)) throw new Error('키 형식이 올바르지 않습니다.');
  const out = [];
  let bits = 0, value = 0;
  for (const ch of clean) {
    value = ((value << 5) | 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch)) & 0xfff;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

async function totp(secret, now = Date.now()) {
  const key = await crypto.subtle.importKey('raw', decodeBase32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const msg = new DataView(new ArrayBuffer(8));
  msg.setUint32(4, Math.floor(now / 30000));
  const h = new DataView(await crypto.subtle.sign('HMAC', key, msg.buffer));
  const code = (h.getUint32(h.getUint8(19) & 15) & 0x7fffffff) % 1e6;
  return String(code).padStart(6, '0');
}
