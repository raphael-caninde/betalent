import { QueryClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'
import Client from 'App/Models/Client'
import StatusMigration from 'App/Models/StatusMigration'
import { DateTime } from 'luxon'
import Address from 'App/Models/Address'
import randomstring from 'randomstring'
import Env from '@ioc:Adonis/Core/Env'

export const importClientData = async (
  legacyDatabase: QueryClientContract,
  clientID?: string | undefined,
  clientEmail?: string | undefined,
  table?: string | undefined
) => {
  try {
    const where = clientID ? { id: clientID } : { email: clientEmail }

    const legacyClient = await legacyDatabase.from('cliente').select('*').where(where).first()

    if (!legacyClient) {
      throw new Error(`Could not find legacy client with ID ${clientID} or email ${clientEmail}`)
    }

    let client = await Client.query().where('email', legacyClient.email).first()

    if (!client) {
      const password =
        legacyClient.cpf_cnpj.replace(/\.|-/gm, '').length >= 11
          ? legacyClient.cpf_cnpj.replace(/\.|-/gm, '')
          : randomstring.generate(40)

      const clientData = {
        name: legacyClient.nome,
        email: legacyClient.email,
        password: password,
        cpfCnpj: legacyClient.cpf_cnpj,
        phone: legacyClient.telefone,
        whatsapp: legacyClient.whatsapp,
        imageUrl: legacyClient.imagem,
        migrated: false,
      }

      client = await Client.create(clientData)

      const address: Address = await Address.findByOrFail('client_id', client.id)

      await address
        .merge({
          cep: legacyClient.cep ? legacyClient.cep.replace(/\D/g, '') : null,
          street: legacyClient.endereco,
          number: legacyClient.numero,
          district: legacyClient.bairro,
          city: legacyClient.cidade,
          uf: legacyClient.estado,
        })
        .save()
    }

    if (!client.migrated) {
      await client.merge({ password: Env.get('MIGRATED_CLIENT_PASSWORD') }).save()
    }

    await legacyDatabase.from('cliente').where('email', client.email).update({ migrated: 1 })

    await client.merge({ migrated: true }).save()

    const migration = await StatusMigration.firstOrCreate(
      { clientId: client.id },
      {
        status: 'CLIENT_MIGRATED',
        startedAt: DateTime.now().toISO()!.slice(0, 19).replace('T', ' '),
      }
    )
    if (migration.status === 'FINISHED' && !table) {
      throw Error('Client already imported!')
    } else {
      return {
        clientId: legacyClient.id,
        clientUUID: client.id,
        clientEmail: client.email,
      }
    }
  } catch (error) {
    const customError = new CustomError('Failed to import client data', error)
    throw customError
  }
}
