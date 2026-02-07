import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'classes'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('period', [
          'WEEKLY',
          'MONTHLY',
          'MONTHLY2',
          'MONTHLY3',
          'MONTHLY4',
          'MONTHLY5',
          'SEMIANNUAL',
          'MONTHLY7',
          'MONTHLY8',
          'MONTHLY9',
          'MONTHLY10',
          'MONTHLY11',
          'ANNUAL',
          'ANNUAL2',
        ])
        .alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('period').alter()
    })
  }
}
