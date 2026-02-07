import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import Team from './Team'

export default class TeamMercadopagoToken extends BaseModel {
  public table = 'team_mercadopago_tokens'

  @column({ isPrimary: true })
  public id: number

  @column()
  public teamId: number

  @belongsTo(() => Team)
  public team: BelongsTo<typeof Team>

  @column()
  public accessToken: string

  @column()
  public refreshToken: string

  @column()
  public state: string

  @column.dateTime({
    prepare(value: DateTime) {
      return value.toFormat('yyyy-MM-dd HH:mm:ss')
    },
  })
  public expiresIn: DateTime

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
