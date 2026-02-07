import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'

import Gateway from 'App/Models/Gateway'

export default class extends BaseSeeder {
  public async run() {
    await Gateway.updateOrCreateMany(
      ['name'],
      [
        {
          name: 'Banco Inter',
        },
        {
          name: 'Mercado Pago',
        },
      ]
    )
  }
}
