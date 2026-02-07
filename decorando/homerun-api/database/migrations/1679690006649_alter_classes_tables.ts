import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'classes'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('image_url').nullable().after('expiration_message')
      table.text('description').nullable().after('expiration_message')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('image_url')
      table.dropColumn('description')
    })
  }
}
