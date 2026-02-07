import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'teams'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('longitude')
      table.string('latitude').after('longitude')
      table.boolean('physical_product').after('latitude')
      table.string('banner_image').after('physical_product')
      table.string('main_photographer').after('banner_image')
      table.string('instagram').after('main_photographer')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('longitude')
      table.dropColumn('latitude')
      table.dropColumn('physical_product')
      table.dropColumn('banner_image')
      table.dropColumn('main_photographer')
      table.dropColumn('instagram')
    })
  }
}
