import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'trackings'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('action', [
          'emailClicked',
          'newPlatformPageButtonClicked',
          'questionCTA',
          'mockCTA',
          'classCTA',
          'freeSevenQuestionsModalCTA',
          'phoneModalView',
          'phoneModalPostpone',
          'phoneModalUpdate',
          'phoneModalClose',
        ])
        .alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('action', [
          'emailClicked',
          'newPlatformPageButtonClicked',
          'questionCTA',
          'mockCTA',
          'classCTA',
          'freeSevenQuestionsModalCTA',
        ])
        .alter()
    })
  }
}
