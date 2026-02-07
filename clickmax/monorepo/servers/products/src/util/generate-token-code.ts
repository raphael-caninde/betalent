import { randomInt } from 'node:crypto'

export function generateOtpCode() {
  return String(randomInt(100000, 999999))
}
