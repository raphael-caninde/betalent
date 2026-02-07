import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'pricings'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.decimal('normal_price')
      table.decimal('thirty_days_price')
      table.decimal('sixty_days_price')
      table.decimal('images_combo_price')
      table.decimal('images_pack_price')
      table.decimal('sixty_days_image_pack_price')
      table.decimal('sixty_days_image_combo_price')
      table.integer('team_id').unsigned().references('id').inTable('teams').onDelete('CASCADE')

      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
