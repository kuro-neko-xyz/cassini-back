import crypto, { ScryptOptions } from "crypto";
import { promisify } from "util";

const COST = 2 ** 17;
const KEY_LENGTH = 64;

const scrypt = promisify<string, Buffer, number, ScryptOptions, Buffer>(
  crypto.scrypt,
);

const derive = (password: string, salt: Buffer, cost: number) =>
  scrypt(password.normalize("NFKC"), salt, KEY_LENGTH, {
    N: cost,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  });

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const key = await derive(password, salt, COST);
  return `scrypt$${COST}$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [scheme, cost, salt, key] = stored.split("$");

  if (scheme != "scrypt" || !cost || !salt || !key) {
    return false;
  }

  const expected = Buffer.from(key, "hex");
  const actual = await derive(password, Buffer.from(salt, "hex"), Number(cost));

  return (
    expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual)
  );
}
