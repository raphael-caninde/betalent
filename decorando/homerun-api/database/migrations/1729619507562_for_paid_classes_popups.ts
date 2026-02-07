import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'popups'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('for_paid_classes').after('class_id').defaultTo(false)
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('for_paid_classes')
    })
  }
}
