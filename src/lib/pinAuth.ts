/**
 * Deterministic client-side PIN hash for Build 1 localStorage mode.
 * Mirrors PostgreSQL pgcrypto crypt() separation so plaintext passcodes
 * are never stored directly in persisted workspace JSON.
 */
const PIN_SALT = 'gsf_build1_pgcrypto_v1::';

export function hashPin(rawPin: string): string {
  const input = `${PIN_SALT}${rawPin.trim()}`;
  // Dual 32-bit FNV-1a + Murmur-style mix producing a deterministic 16-char hex digest
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i * 17);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 ^= h1 >>> 16;
  h2 ^= h2 >>> 13;
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `pgc$${part1}${part2}`;
}

export function verifyPinHash(rawPin: string, storedHash: string): boolean {
  if (!rawPin || !storedHash) return false;
  return hashPin(rawPin) === storedHash;
}
