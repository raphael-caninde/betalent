import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'notifications'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('class_id').unsigned().defaultTo(null).alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('class_id').unsigned().alter()
    })
  }
}
