import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import {
  AutocompleteOfferSchema,
  AutocompleteProductSchema,
  AutocompleteProjectSchema,
} from './models.js'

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
      return this.crmServices.autocomplete.listProjects(req.session.user.id)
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
      return this.crmServices.autocomplete.listOffers(req.session.user.id)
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
      return this.crmServices.autocomplete.listProducts(req.session.user.id)
    },
  )
})
