import { pbkdf2, randomBytes } from 'react-native-quick-crypto';

const ITERATIONS = 12000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

export interface PasswordHash {
  hash: string;
  salt: string;
}

export function hashPassword(
  password: string,
  salt?: string,
): Promise<PasswordHash> {
  const usedSalt = salt ?? randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    pbkdf2(password, usedSalt, ITERATIONS, KEY_LENGTH, DIGEST, (error, key) => {
      if (error || !key) {
        reject(error ?? new Error('Hachage impossible.'));
        return;
      }
      resolve({ hash: key.toString('hex'), salt: usedSalt });
    });
  });
}

export async function verifyPassword(
  password: string,
  hash: string,
  salt: string,
): Promise<boolean> {
  const next = (await hashPassword(password, salt)).hash;
  return next === hash;
}
