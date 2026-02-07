import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'mock_resolutions'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.time('conclusion_time').after('client_id').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('conclusion_time')
    })
  }
}
