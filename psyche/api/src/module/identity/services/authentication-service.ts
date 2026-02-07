import bcrypt from 'bcrypt'
import { PasswordMismatch } from '../exceptions.js'

export class AuthenticationService {
  async comparePasswords(password: string, passwordHash: string) {
    const isValid = await bcrypt.compare(password, passwordHash)

    if (!isValid) {
      throw new PasswordMismatch()
    }
  }
}
