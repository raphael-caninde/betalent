import { QueryClientContract, TransactionClientContract } from '@ioc:Adonis/Lucid/Database'
import { CustomError } from 'App/Jobs/ImportClientDatum/ImportClientDatum'

/* eslint-disable camelcase */
export const importClientAddressData = async (
  legacyDatabase: QueryClientContract,
  database: TransactionClientContract,
  clientUUID: string,
  clientId: string
) => {
  try {
    const legacyClientAddress = await legacyDatabase
      .from('cliente')
      .select('*')
      .where('id', String(clientId))
      .first()

    await database.table('addresses').insert({
      client_id: clientUUID,
      street: legacyClientAddress.endereco,
      number: legacyClientAddress.numero,
      district: legacyClientAddress.bairro,
      cep: legacyClientAddress.cep,
      city: legacyClientAddress.cidade,
      uf: legacyClientAddress.estado,
    })
  } catch (error) {
    const customError = new CustomError('Failed to import client address data', error)
    throw customError
  }
}
