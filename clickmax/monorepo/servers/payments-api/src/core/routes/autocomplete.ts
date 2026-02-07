import { tp } from '@clickmax/api-utils'
import {
  AutocompleteOfferSchema,
  AutocompleteProductSchema,
  AutocompleteProjectSchema,
  AutocompleteUTMSchema,
} from '@clickmax/payments-core'
import { Type } from '@fastify/type-provider-typebox'

export const AutocompleteRoutes = tp(async (scope) => {
  scope.get(
    '/autocomplete/projects',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Autocomplete'],
        operationId: 'autocompleteProjects',
        response: {
          '2xx': Type.Array(AutocompleteProjectSchema),
        },
      },
    },
    async function (req) {
      return this.paymentsServices.autocomplete.listProjects(req.session.user.id)
    },
  )

  scope.get(
    '/autocomplete/offers',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Autocomplete'],
        operationId: 'autocompleteOffers',
        response: {
          '2xx': Type.Array(AutocompleteOfferSchema),
        },
      },
    },
    async function (req) {
      return this.paymentsServices.autocomplete.listOffers(req.session.user.id)
    },
  )

  scope.get(
    '/autocomplete/products',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Autocomplete'],
        operationId: 'autocompleteProducts',
        response: {
          '2xx': Type.Array(AutocompleteProductSchema),
        },
      },
    },
    async function (req) {
      return this.paymentsServices.autocomplete.listProducts(req.session.user.id)
    },
  )

  scope.get(
    '/autocomplete/utms',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Autocomplete'],
        operationId: 'autocompleteUTMs',
        response: {
          '2xx': AutocompleteUTMSchema,
        },
      },
    },
    async function (req) {
      return this.paymentsServices.autocomplete.listUTMs(req.session.user.id)
    },
  )
})
