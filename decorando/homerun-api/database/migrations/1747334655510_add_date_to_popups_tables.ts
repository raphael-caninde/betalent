import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'popups'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dateTime('start_at').nullable().after('delay')
      table.dateTime('end_at').nullable().after('start_at')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('start_at')
      table.dropColumn('end_at')
    })
  }
}
