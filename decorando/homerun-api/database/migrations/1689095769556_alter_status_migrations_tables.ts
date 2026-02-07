import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'status_migrations'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.json('info').after('status').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('info')
    })
  }
}
