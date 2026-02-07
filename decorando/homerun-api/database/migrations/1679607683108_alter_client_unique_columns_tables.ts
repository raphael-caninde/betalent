import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'clients'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropUnique(['whatsapp'])
      table.dropUnique(['phone'])
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('whatsapp').unique().alter()
      table.string('phone').unique().alter()
    })
  }
}
