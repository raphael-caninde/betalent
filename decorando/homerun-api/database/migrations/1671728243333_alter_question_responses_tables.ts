import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'question_responses'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('is_correct').after('client_response')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('is_correct')
    })
  }
}
