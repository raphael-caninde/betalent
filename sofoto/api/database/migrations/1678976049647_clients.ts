import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'clients'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('name').notNullable()
      table.string('email', 255).notNullable().unique()
      table.string('password', 180).notNullable()
      table.string('telephone').nullable()
      table.string('instagram').nullable()
      table.string('cpf').nullable()
      table.string('bike').nullable()
      table.string('profile_picture').nullable()
      table.string('mercado_pago_customer_id').nullable()
      table.string('mercado_pago_default_card_id').nullable()
      table.string('remember_me_token').nullable()
      table.string('register_token').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
