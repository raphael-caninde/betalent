import type { AdminDao } from '@module/admin/infra/dao/admin-dao.js'
import bcrypt from 'bcrypt'

export class SessionService {
  constructor(private adminDao: AdminDao) {}

  async authenticate(email: string, password: string) {
    const admin = await this.adminDao.findByEmail(email)
    if (!admin) {
      return
    }
    const isPasswordCorrect = await bcrypt.compare(password, admin.password || '')
    if (!isPasswordCorrect) {
      throw new Error('Invalid email or password')
    }
    return {
      id: admin.id,
      email: admin.email,
    }
  }
}
