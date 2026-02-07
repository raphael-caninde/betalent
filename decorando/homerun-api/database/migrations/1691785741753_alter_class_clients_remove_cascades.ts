import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_clients'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('code_id')
      table.foreign('code_id').references('id').inTable('class_codes').onDelete('NO ACTION')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('code_id')
      table.foreign('code_id').references('id').inTable('class_codes').onDelete('CASCADE')
    })
  }
}
