/* eslint-disable camelcase */
import { QueryClientContract, TransactionClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

export const importClientLoginData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('client_logins')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const legacyClientLogins = await legacyDatabase
      .from('cliente_login')
      .select('*')
      .where('id_aluno', String(clientId))
    console.log(legacyClientLogins)
    const loginsArray: Array<{
      client_id: string
      created_at: Date
      updated_at: Date
    }> = []

    const loginPromises = legacyClientLogins.map(async (legacyClientLogin) => {
      return {
        client_id: clientUUID,
        created_at: legacyClientLogin.data_entrada,
        updated_at: legacyClientLogin.data_entrada,
      }
    })

    const loginResults = await Promise.all(loginPromises)

    const validLogins = loginResults.filter(
      (
        login
      ): login is {
        client_id: string
        created_at: Date
        updated_at: Date
      } => login !== null
    )
    loginsArray.push(...validLogins)
    console.log(loginsArray)
    if (loginsArray.length > 0) {
      await database.insertQuery().table('client_logins').insert(loginsArray)
    }
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'CLIENT_MIGRATED',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'CLIENT_MIGRATED',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client login data', error)
    throw customError
  }
}
