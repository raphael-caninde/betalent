import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'promotional_landing_pages'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('promotional_title')
      table.string('promotional_subtitle')
      table.text('promotional_text')
      table.string('promotional_image')
      table.string('promotional_button_text')
      table.string('promotional_rdstation_tag')
      table.integer('class_id').unsigned().notNullable()
      table.foreign('class_id').references('id').inTable('classes').onDelete('CASCADE')
      table.boolean('is_active').defaultTo(true)
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
