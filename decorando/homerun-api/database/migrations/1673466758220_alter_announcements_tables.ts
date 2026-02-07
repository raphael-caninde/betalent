import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'announcements'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('type')
      table.dropColumn('field')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('field')
      table.dropColumn('type')
    })
  }
}
