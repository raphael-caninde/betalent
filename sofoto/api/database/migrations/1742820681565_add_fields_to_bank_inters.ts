/* eslint-disable camelcase */
import Encryption from '@ioc:Adonis/Core/Encryption'
import Database from '@ioc:Adonis/Lucid/Database'
import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'team_mercadopago_tokens'

  public async up() {
    this.schema.renameTable('team_mercadopago_tokens', 'team_gateways')
    this.tableName = 'team_gateways'
    this.schema.alterTable(this.tableName, async (table) => {
      table
        .integer('gateway_id')
        .unsigned()
        .references('id')
        .inTable('gateways')
        .onUpdate('CASCADE')
        .onDelete('CASCADE')
        .notNullable()
        .defaultTo(1)
        .after('team_id')
      table.text('gateway_data').after('gateway_id').notNullable()
    })
    this.defer(async () => {
      const gateways = await Database.query().from('team_gateways')

      for await (const gateway of gateways) {
        await Database.from('team_gateways')
          .where('id', gateway.id)
          .update({
            gateway_data: Encryption.encrypt({
              accessToken: gateway.access_token,
              refreshToken: gateway.refresh_token,
              expiresIn: gateway.expires_in,
            }),
          })
      }
    })
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('access_token')
      table.dropColumn('refresh_token')
      table.dropColumn('expires_in')
    })
  }

  public async down() {
    this.schema.renameTable('team_gateways', 'team_mercadopago_tokens')
    this.tableName = 'team_mercadopago_tokens'
    this.schema.alterTable(this.tableName, async (table) => {
      table.string('access_token')
      table.string('refresh_token')
      table.timestamp('expires_in', { useTz: true })
      table.dropColumn('gateway_id')
      table.dropColumn('gateway_data')
    })
  }
}
