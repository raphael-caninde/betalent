import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'matters'

  public async up() {
    this.schema.raw('SET FOREIGN_KEY_CHECKS = 0')
    this.schema.dropTableIfExists(this.tableName)
    this.schema.raw('SET FOREIGN_KEY_CHECKS = 1')
  }

  public async down() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.text('name')
      table.integer('position').index()
      table.integer('subject_id').unsigned().notNullable()
      table.foreign('subject_id').references('id').inTable('subjects').onDelete('CASCADE')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }
}
