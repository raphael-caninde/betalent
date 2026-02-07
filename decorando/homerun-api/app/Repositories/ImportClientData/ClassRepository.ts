import Database, {
  QueryClientContract,
  TransactionClientContract,
} from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientClassesData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('class_clients')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const legacyClientClasses = await legacyDatabase
      .from('turma_aluno')
      .select('*')
      .where('id_aluno', String(clientId))
      .exec()

    const classesArray: Array<{
      client_id: string
      class_id: number
      is_canceled: number
      cancellation_reason: string
      is_refunded: number
      expiration_date: Date
      created_at: Date
      updated_at: Date
    }> = []

    const classPromises = legacyClientClasses.map(async (legacyClientClass) => {
      const clientClass = await Database.from('classes')
        .where('id', legacyClientClass.id_turma)
        .first()

      if (!clientClass) {
        return null
      }

      return {
        client_id: clientUUID,
        class_id: legacyClientClass.id_turma,
        is_canceled: 0,
        cancellation_reason: '',
        is_refunded: Number(legacyClientClass.reembolso),
        expiration_date: legacyClientClass.data_expira,
        created_at: legacyClientClass.data_cadastro,
        updated_at: legacyClientClass.data_cadastro,
      }
    })

    const classResults = await Promise.all(classPromises)
    const validClasses = classResults.filter(
      (
        _class
      ): _class is {
        client_id: string
        class_id: number
        is_canceled: number
        cancellation_reason: string
        is_refunded: number
        expiration_date: Date
        created_at: Date
        updated_at: Date
      } => _class !== null
    )
    classesArray.push(...validClasses)

    if (classesArray.length > 0) {
      await database.insertQuery().table('class_clients').insert(classesArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_CLASSES_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_CLASSES_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client class data', error)
    throw customError
  }
}
