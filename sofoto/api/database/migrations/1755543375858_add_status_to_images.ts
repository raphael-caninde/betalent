import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'images'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('status', ['pending', 'processing', 'completed_raw', 'completed_preview'])
        .defaultTo('completed_preview')
        .after('code')
      table.float('confidence').nullable().after('status')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumns('status', 'confidence')
    })
  }
}
