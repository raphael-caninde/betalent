import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'modules'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.text('description').after('name')
      table.string('image').after('url')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('description')
      table.dropColumn('image')
    })
  }
}
