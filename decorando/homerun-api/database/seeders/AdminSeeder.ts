import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import Admin from 'App/Models/Admin'

export default class extends BaseSeeder {
  public async run() {
    const admin = await Admin.create({
      name: 'Admin',
      email: 'admin@admin.com',
      password: 'flixweb123',
    })

    await admin.related('roles').sync([1, 2, 3])
  }
}
