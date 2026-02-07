import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'teams'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('longitude')
      table.dropColumn('latitude')
      table.string('team_address').after('instagram')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('team_address')
    })
  }
}
