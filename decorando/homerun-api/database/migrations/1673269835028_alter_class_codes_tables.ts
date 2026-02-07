import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_codes'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('type', ['WEEKLY', 'MONTHLY', 'SEMIANNUAL', 'ANNUAL']).alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('type').alter()
    })
  }
}
