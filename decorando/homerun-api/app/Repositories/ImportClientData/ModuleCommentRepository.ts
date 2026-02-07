import { QueryClientContract, TransactionClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'

/* eslint-disable camelcase */
export const importClientModuleCommentData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string,
  startedAt: string | null,
  finishedAt: string | null
) => {
  if (startedAt !== null && finishedAt !== null) {
    await database
      .from('module_comments')
      .where('client_id', clientUUID)
      .whereBetween('created_at', [startedAt, finishedAt])
      .delete()
  }

  try {
    const moduleIds = (await legacyDatabase.from('modulo').select('id')).map((row) => row.id)

    const legacyContents = await legacyDatabase
      .from('conteudo')
      .select('*')
      .whereIn('id_modulo', moduleIds)
      .exec()

    const legacyContentsIds = legacyContents.map((row) => row.id)

    const contentIds = await database
      .from('contents')
      .select('id', 'name', 'description')
      .whereIn(
        'name',
        legacyContents.map((row) => row.nome)
      )
      .whereIn(
        'description',
        legacyContents.map((row) => row.descricao)
      )
      .exec()

    const legacyClientModules = await legacyDatabase
      .from('modulo_comentario')
      .select('*')
      .where('id_aluno', String(clientId))
      .whereIn(
        'id_conteudo',
        legacyContentsIds.map((id) => String(id))
      )
      .exec()

    const modulesArray: Array<{
      content_id: number
      client_id: string
      text: string
      response: string
      is_readed: number
      is_approved: number
      created_at: Date
      updated_at: Date
    }> = []

    const findContentId = (name: string, description: string) => {
      const content = contentIds.find(
        (content) => content.name === name && content.description === description
      )
      if (content) {
        return content.id
      }
      return null
    }

    const modulePromises = legacyClientModules.map(async (legacyClientModule) => {
      const contentId = findContentId(legacyClientModule.nome, legacyClientModule.descricao)
      return {
        content_id: contentId | legacyClientModule.id_conteudo,
        client_id: clientUUID,
        text: legacyClientModule.texto,
        response: legacyClientModule.resposta,
        is_readed: legacyClientModule.lido,
        is_approved: legacyClientModule.liberar,
        created_at: legacyClientModule.data_cadastro,
        updated_at: legacyClientModule.data_cadastro,
      }
    })

    const moduleResults = await Promise.all(modulePromises)
    const validModules = moduleResults.filter(
      (
        module
      ): module is {
        content_id: number
        client_id: string
        text: string
        response: string
        is_readed: number
        is_approved: number
        created_at: Date
        updated_at: Date
      } => module !== null
    )
    modulesArray.push(...validModules)

    if (modulesArray.length > 0) {
      await database.insertQuery().table('module_comments').insert(modulesArray)
    }

    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MODULE_COMMENT_DATA',
      }
    )
  } catch (error) {
    await StatusMigration.updateOrCreate(
      { clientId: clientUUID },
      {
        status: 'MIGRATING_MODULE_COMMENT_DATA',
        exception: String(error),
        finishedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    const customError = new CustomError('Failed to import client modules comments data', error)
    throw customError
  }
}
