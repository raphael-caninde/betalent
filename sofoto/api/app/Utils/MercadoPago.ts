/* eslint-disable camelcase */
import { Customer, MercadoPagoConfig } from 'mercadopago'

import BadRequestException from 'App/Exceptions/BadRequestException'
import Client from 'App/Models/Client'

export async function CreateCustomer(user: Client, mercadoPagoClient: MercadoPagoConfig) {
  const customers = new Customer(mercadoPagoClient)

  const getCustomer = await customers.search({
    options: {
      email: user.email,
    },
  })
  const firstName = user.name.split(' ')[0]
  const lastName = user.name.substring(firstName.length).trim()

  if (getCustomer.results && getCustomer.results.length > 0) {
    await user.merge({ mercadoPagoCustomerId: getCustomer.results![0].id }).save()
  }

  if (!getCustomer.results || !getCustomer.results![0]) {
    try {
      const customer = await customers.create({
        body: {
          first_name: firstName.length > 30 ? firstName.substring(0, 29) : firstName,
          email: user.email,
          last_name: lastName.length ? lastName.substring(0, 29) : 'sofoto',
        },
      })

      await user.merge({ mercadoPagoCustomerId: customer.id }).save()
    } catch (err) {
      throw new BadRequestException(err)
    }
  }
}
