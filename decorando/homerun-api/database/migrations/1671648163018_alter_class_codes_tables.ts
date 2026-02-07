import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_codes'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('type', ['weekly', 'monthly', 'quarterly', 'semiannual', 'annual']).alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('type').alter()
    })
  }
}
