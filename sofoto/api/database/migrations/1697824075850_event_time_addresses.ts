import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'events'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('event_banner').after('title')
      table.time('event_start').after('event_banner')
      table.time('event_end').after('event_start')
      table.string('event_address').after('event_end')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('event_banner')
      table.dropColumn('event_start')
      table.dropColumn('event_end')
      table.dropColumn('event_address')
    })
  }
}
