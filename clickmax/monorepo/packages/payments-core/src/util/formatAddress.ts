import type { BuyerSchema } from '@clickmax/models/payments'
import type { Static } from '@sinclair/typebox'

export const formatAddress = (address: Static<typeof BuyerSchema.properties.address>) => {
  const { street, number, complement, neighborhood, zipCode } = address

  // Usa um array de objetos para melhor manutenção e formatação
  const addressParts = [street, number, complement, neighborhood, zipCode]

  // Filtra valores vazios (não apenas undefined, mas também null, string vazia, etc)
  // Retorno: "Avenida Paulista, 1000, Sala 123, Bela Vista, 01310-100"
  return addressParts.filter((part) => Boolean(part)).join(', ')
}
