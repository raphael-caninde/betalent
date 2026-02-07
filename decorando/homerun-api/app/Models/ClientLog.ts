import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'

export const actions = ['clear_history'] as const
export const actionsContent = {
  clearHistory: {
    action: 'clear_history' as Actions,
    icon: 'clearHistoryIcon',
    description: 'Histórico limpo no dia %d.',
    color: '#ff0000',
    clientSideShow: true,
  },
}

export type Actions = (typeof actions)[number]

export default class ClientLog extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public action: Actions

  @column()
  public color: string

  @column()
  public icon: string

  @column()
  public description: string

  @column()
  public clientSideShow: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime
}
