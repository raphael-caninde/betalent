import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'contents'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.text('description').alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('description').alter()
    })
  }
}
