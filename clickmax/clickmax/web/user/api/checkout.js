import { AccountApi, ClientApi } from './api'

const CheckoutApi = {
  getCards: async () => {
    try {
      const response = await ClientApi.get('/accounts/cards')

      const data = await response.json()

      if (response.ok) {
        return { ok: true, data: data.cards }
      }

      return data.errors
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  orders: async () => {
    try {
      const response = await ClientApi.get('/accounts/orders')

      const data = await response.json()

      if (response.ok) {
        return { ok: true, data: data.orders }
      }

      return data.errors
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  createCard: async (payload) => {
    try {
      const response = await ClientApi.post('/accounts/cards', payload)

      if (response.ok) {
        return { ok: true }
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  payment: async (payload) => {
    try {
      const response = await ClientApi.put('/accounts/plans', payload)

      const data = await response.json()

      if (response.ok) {
        if (!data.error) {
          return { ok: true }
        }
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  /**
   *
   * @param {{cardId:string}} payload
   *
   */
  defaultCard: async ({ cardId }) => {
    try {
      const response = await ClientApi.get(`/accounts/cards/${cardId}/default`)

      if (response.ok) {
        return { ok: true }
      }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  /**
   *
   * @param {{cardId:string}} payload
   *
   */
  deleteCard: async ({ cardId }) => {
    try {
      const response = await ClientApi.delete(`/accounts/cards/${cardId}`)

      const data = await response.json()

      if (response.ok) {
        return { ok: true, data: data.plan }
      }

      return data.errors
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  plans: async () => {
    try {
      const response = await ClientApi.get('/accounts/plans')

      const data = await response.json()

      if (response.ok) {
        return { ok: true, data: data.plan }
      }

      return { ok: false, data: data.errors }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  async tokenizeCard (payload) {
    return new Promise((resolve, reject) => {
      window.Ticto.encryptCard({ cardData: payload.card, cardHolder: payload.holder }, {
        onSuccess: (data) => {
          resolve(data)
        },
        onError: (errors) => {
          reject(errors)
        },
      })
    })
  },
  renovation: async () => {
    try {
      const response = await ClientApi.get('/accounts/orders/renovation')

      const data = await response.json()

      if (response.ok) {
        return { ok: true, data: data.plan }
      }

      return data.errors
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  plansPublic: async () => {
    try {
      const response = await AccountApi.get('/plans/public')

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  checkInstallments: async ({ installments, id }) => {
    try {
      const response = await ClientApi.post('/accounts/installments', {
        planId: id,
        installments,
      })

      const data = await response.json()

      if (response.ok) {
        return data
      }

      return data.errors
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
}

export default CheckoutApi
