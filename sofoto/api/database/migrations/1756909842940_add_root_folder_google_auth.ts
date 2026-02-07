/* eslint-disable camelcase */
import Database from '@ioc:Adonis/Lucid/Database'
import BaseSchema from '@ioc:Adonis/Lucid/Schema'

import GoogleAuth from 'App/Models/GoogleAuth'

export default class extends BaseSchema {
  protected tableName = 'google_auths'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('user_id')
      table.dropColumn('user_id')
      table
        .integer('team_id')
        .unsigned()
        .references('id')
        .inTable('teams')
        .onUpdate('CASCADE')
        .onDelete('CASCADE')
        .nullable()
        .after('id')
      table.string('root_folder_id').nullable().after('team_id')
    })

    this.defer(async () => {
      await Database.from(this.tableName).update({ team_id: 2 }).whereNull('team_id')
    })

    this.schema.alterTable(this.tableName, (table) => {
      table.integer('team_id').unsigned().notNullable().alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('team_id')
      table.dropColumn('team_id')
      table.dropColumn('root_folder_id')
      table.integer('user_id').unsigned().references('id').inTable('users').after('id').nullable()
    })

    this.defer(async () => {
      await GoogleAuth.query().update({ user_id: 5 }).whereNull('user_id')
    })

    this.schema.alterTable(this.tableName, (table) => {
      table.integer('user_id').unsigned().notNullable().alter()
    })
  }
}
