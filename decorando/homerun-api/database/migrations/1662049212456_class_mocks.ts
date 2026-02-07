import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_mocks'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('mock_id').unsigned().notNullable()
      table.foreign('mock_id').references('id').inTable('mock_exams').onDelete('CASCADE')
      table.integer('class_id').unsigned().notNullable()
      table.foreign('class_id').references('id').inTable('classes').onDelete('CASCADE')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }

  public async down() {
    this.schema.dropTableIfExists(this.tableName)
  }
}
