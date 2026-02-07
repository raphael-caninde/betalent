import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'question_errors'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('type', ['answer_error', 'title_error', 'description_error']).after('text')
      table.boolean('isWrongExplanation').after('type').defaultTo('false')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('type')
      table.dropColumn('isWrongExplanation')
    })
  }
}
