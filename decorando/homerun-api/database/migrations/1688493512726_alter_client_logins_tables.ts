import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'client_logins'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('platform').after('client_id')
      table.string('os_version').after('platform')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('platform')
      table.dropColumn('os_version')
    })
  }
}
