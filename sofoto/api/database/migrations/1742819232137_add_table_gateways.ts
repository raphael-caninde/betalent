import BaseSchema from '@ioc:Adonis/Lucid/Schema'

import Gateway from 'App/Models/Gateway'

export default class extends BaseSchema {
  protected tableName = 'gateways'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name').notNullable()
      table.string('slug').notNullable()
      table.boolean('is_active').defaultTo(true)
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })

    this.defer(async () => {
      await Gateway.createMany([
        {
          name: 'Mercado Pago',
          isActive: true,
        },
        {
          name: 'Banco Inter',
          isActive: true,
        },
      ])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
