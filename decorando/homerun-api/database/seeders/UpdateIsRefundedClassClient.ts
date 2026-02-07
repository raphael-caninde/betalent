import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import ClassClient from 'App/Models/ClassClient'

export default class extends BaseSeeder {
  public async run() {
    await ClassClient.query()
      .where('isRefunded', false)
      .where('isCancelled', true)
      .where('cancellation_reason', 'refunded')
      .update({ isRefunded: 1 })
  }
}
