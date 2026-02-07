import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class AddCategoryIdToModules extends BaseSchema {
  protected tableName = 'modules'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('category_id').unsigned().nullable().after('id')
      table.foreign('category_id').references('id').inTable('categories').onDelete('SET NULL')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['category_id'])
      table.dropColumn('category_id')
    })
  }
}
