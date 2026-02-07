import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'tags'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('type', ['mainType', 'subType', 'generic', 'color']).defaultTo('mainType').alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('type', ['mainType', 'subType', 'generic']).defaultTo('mainType').alter()
    })
  }
}
