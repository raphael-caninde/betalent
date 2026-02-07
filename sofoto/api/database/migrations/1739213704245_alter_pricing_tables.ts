import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'pricings'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('images_combo_price')
      table.dropColumn('images_pack_price')
      table.dropColumn('sixty_days_image_pack_price')
      table.dropColumn('sixty_days_image_combo_price')

      table.decimal('two_images_percentage').defaultTo(29.92).after('sixty_days_price')
      table.decimal('three_images_percentage').defaultTo(39.89).after('two_images_percentage')
      table.decimal('four_images_percentage').defaultTo(44.88).after('three_images_percentage')
      table.decimal('five_images_percentage').defaultTo(54.3).after('four_images_percentage')
      table.decimal('six_images_percentage').defaultTo(56.56).after('five_images_percentage')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('two_images_percentage')
      table.dropColumn('three_images_percentage')
      table.dropColumn('four_images_percentage')
      table.dropColumn('five_images_percentage')
      table.dropColumn('six_images_percentage')
      table.decimal('images_combo_price')
      table.decimal('images_pack_price')
      table.decimal('sixty_days_image_pack_price')
      table.decimal('sixty_days_image_combo_price')
    })
  }
}
