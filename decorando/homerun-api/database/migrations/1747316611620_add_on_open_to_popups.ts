import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'popups'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('on_open').defaultTo(true).after('for_paid_classes')
      table.boolean('on_close').defaultTo(false).after('on_open')
      table.integer('delay').nullable().after('on_close')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('on_open')
      table.dropColumn('on_close')
      table.dropColumn('delay')
    })
  }
}
