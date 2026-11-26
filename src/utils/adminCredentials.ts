const ADMIN_GATE_SALT = 'alinma-gold-admin-v1';
const EXPECTED_USERNAME_HASH =
  '994fc400cc2fcb4e6fd6af3bb907b9ad716d661ad27a5b06673cc509e144d2a4';
const EXPECTED_PASSWORD_HASH =
  'f67f85e12ba6e21db4236a4e01b506356c887bd8c814da5fe5710db688a55e1e';

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digestBuffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digestBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyAdminGateCredentials(
  rawUsername: string,
  rawPassword: string
): Promise<boolean> {
  const username = rawUsername.trim();
  const password = rawPassword.trim();

  if (!username || !password) {
    return false;
  }

  const [usernameHash, passwordHash] = await Promise.all([
    sha256Hex(`${ADMIN_GATE_SALT}:u:${username}`),
    sha256Hex(`${ADMIN_GATE_SALT}:p:${password}`),
  ]);

  return (
    constantTimeHexEqual(usernameHash, EXPECTED_USERNAME_HASH) &&
    constantTimeHexEqual(passwordHash, EXPECTED_PASSWORD_HASH)
  );
}
