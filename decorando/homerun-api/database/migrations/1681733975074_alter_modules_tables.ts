import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'modules'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('show_percentage').after('is_free').defaultTo(true)
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('show_percentage')
    })
  }
}
