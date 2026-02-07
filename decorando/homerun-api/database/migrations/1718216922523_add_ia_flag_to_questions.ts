import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'questions'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('ia_generated').after('is_from_client')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('ia_generated')
    })
  }
}
