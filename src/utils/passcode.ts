const EXPECTED_PASSCODE_LENGTH = 6;
const EXPECTED_FNV_HASH = '9ed4dcb0';
const EXPECTED_DJB2_HASH = '5d616e56';

export function verifyPasscode(rawValue: string): boolean {
  const candidate = rawValue.trim();
  if (candidate.length !== EXPECTED_PASSCODE_LENGTH) {
    return false;
  }

  let fnv = 2166136261;
  let djb2 = 5381;

  for (let i = 0; i < candidate.length; i += 1) {
    const code = candidate.charCodeAt(i);
    fnv ^= code;
    fnv = Math.imul(fnv, 16777619);
    djb2 = Math.imul(djb2, 33) ^ code;
  }

  return (
    (fnv >>> 0).toString(16) === EXPECTED_FNV_HASH &&
    (djb2 >>> 0).toString(16) === EXPECTED_DJB2_HASH
  );
}
