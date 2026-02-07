import { CheckoutApi } from '@/api'
import {
  createBuyerCard,
  deleteBuyerCard,
  generateCardHash,
  generateCardHashInternal,
  getBuyerCards,
  setDefaultBuyerCard,
  updateSubscription,
} from '@/query'
import { proxy } from 'valtio'

const state = proxy({
  showCards: {
    isLoading: false,
    isSuccess: false,
    firtsLoading: true,
    isError: false,
    error: undefined,
    data: undefined,
  },
  createCard: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    error: undefined,
  },
  defaultCard: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
  defaultCardPlan: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
  deleteCreditCard: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    error: undefined,
  },
  plansPublic: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    error: undefined,
    data: undefined,
  },
  plans: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    error: undefined,
    data: undefined,
  },
  tokenizeCard: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
  checkInstallments: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
  renovation: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    error: undefined,
    data: undefined,
  },
  orders: {
    isLoading: false,
    firtsLoading: true,
    isSuccess: false,
    error: undefined,
    data: undefined,
  },
  payment: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    error: undefined,
  },
  generateCardHash: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
  generateCardHashInternal: {
    isLoading: false,
    isSuccess: false,
    isError: false,
    data: undefined,
  },
})

export const checkoutActions = {
  async showCards () {
    state.showCards.isSuccess = false
    state.defaultCardPlan.isSuccess = false
    state.showCards.isLoading = true
    state.showCards.error = undefined

    const response = await getBuyerCards()

    if (response.error) {
      state.showCards.error = response

      return { isSuccess: false, error: state.showCards.error }
    }

    state.showCards.data = response
    state.showCards.isSuccess = true
    state.showCards.isLoading = false
    state.showCards.firtsLoading = response.false
    return { isSuccess: true, data: response }
  },
  async orders () {
    state.orders.isSuccess = false
    state.orders.isLoading = true
    state.orders.error = undefined

    const response = await CheckoutApi.orders()

    if (response.ok) {
      state.orders.isSuccess = true
      state.orders.data = response.data
      state.orders.isLoading = false
      state.orders.firtsLoading = response.false
      return { isSuccess: true, data: response.data }
    }

    if (response.error) {
      state.orders.error = response

      return { isSuccess: false, error: state.orders.error }
    }

    state.showCards.isLoading = false
  },
  /**
   *
   * @param payload
   *
   */
  async createCard (payload) {
    state.createCard.isSuccess = false
    state.createCard.isLoading = true

    const response = await createBuyerCard(payload)

    if (response.error) {
      state.createCard.error = response

      return { isSuccess: false, error: state.createCard.error }
    }

    state.createCard.data = response
    state.createCard.isSuccess = true
    state.createCard.isLoading = false

    return { isSuccess: true, response }
  },
  /**
   *
   * @param {{cardId:string}} payload
   *
   */
  async defaultCard (payload) {
    state.defaultCard.isSuccess = false
    state.defaultCard.isLoading = true
    state.defaultCard.isError = undefined

    const response = await setDefaultBuyerCard(payload)

    if (response.error) {
      state.defaultCard.isError = response
      state.defaultCard.isLoading = false

      return { isSuccess: false, error: state.defaultCard.isError }
    }

    state.defaultCard.isSuccess = true
    state.defaultCard.isLoading = false
    return { isSuccess: true }
  },
  /**
   *
   * @param {{cardId:string}} payload
   *
   */
  async deleteCreditCard (payload) {
    state.deleteCreditCard.isSuccess = false
    state.deleteCreditCard.isLoading = true
    state.deleteCreditCard.error = undefined

    const response = await deleteBuyerCard(payload)

    if (response.error) {
      state.deleteCreditCard.error = response
      state.deleteCreditCard.isLoading = false

      return { isSuccess: false, error: state.deleteCreditCard.error }
    }

    state.deleteCreditCard.isSuccess = true
    state.deleteCreditCard.isLoading = false
    return { isSuccess: true }
  },
  async plans () {
    state.plans.isSuccess = false
    state.plans.isLoading = true
    state.plans.error = undefined

    const response = await CheckoutApi.plans()

    if (response.ok) {
      state.plans.isSuccess = true
      state.plans.data = response.data
      state.plans.firtsLoading = false

      return { isSuccess: true, data: response.data }
    }

    if (response.error) {
      state.plans.error = response

      return { isSuccess: false, error: state.plans.error }
    }

    state.plans.isLoading = false
  },
  async plansPublic () {
    state.plansPublic.isSuccess = false
    state.plansPublic.isLoading = true
    state.plansPublic.error = undefined

    const response = await CheckoutApi.plansPublic()

    if (response.plans) {
      state.plansPublic.data = response.plans
      state.plansPublic.isSuccess = true
      state.plansPublic.firtsLoading = false
      state.plansPublic.isLoading = false

      return { isSuccess: true, data: response.plans }
    }

    state.plansPublic.firtsLoading = false
    state.plansPublic.error = response
    state.plansPublic.isLoading = false

    return { isSuccess: false, error: state.plansPublic.error }
  },
  /**
   *
   * @param payload
   *
   */
  async generateCardHash () {
    state.generateCardHash.isSuccess = false
    state.generateCardHash.isLoading = true

    try {
      const response = await generateCardHash()

      if (response?.errors) {
        state.generateCardHash.isError = true
        state.generateCardHash.isLoading = false

        return { isSuccess: false, error: response }
      }

      state.generateCardHash.isSuccess = true
      state.generateCardHash.isLoading = false

      return { isSuccess: true, data: response }
    } catch (error) {
      state.generateCardHash.isError = true
      state.generateCardHash.isLoading = false

      return { isSuccess: false, error: error.errors[0] }
    }
  },
  async generateCardHashInternal () {
    state.generateCardHashInternal.isSuccess = false
    state.generateCardHashInternal.isLoading = true

    try {
      const response = await generateCardHashInternal()

      if (response?.errors) {
        state.generateCardHashInternal.isError = true
        state.generateCardHashInternal.isLoading = false

        return { isSuccess: false, error: response }
      }

      state.generateCardHashInternal.isSuccess = true
      state.generateCardHashInternal.isLoading = false

      return { isSuccess: true, data: response }
    } catch (error) {
      state.generateCardHashInternal.isError = true
      state.generateCardHashInternal.isLoading = false

      return { isSuccess: false, error: error.errors[0] }
    }
  },
  async tokenizeCard (gateway, data) {
    state.tokenizeCard.isSuccess = false
    state.tokenizeCard.isLoading = true

    const response = await fetch(
      `${gateway.endpointUrl}/v1/card/tokenize/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${gateway.token}`,
        },
        body: JSON.stringify({
          holder_name: data.cardName,
          expiration_month: data.validity.substring(0, 2),
          expiration_year: data.validity.slice(-2),
          card_number: data.cardNumber,
          security_code: data.cvv,
        }),
      }
    )

    const responseData = await response.json()

    if (response?.errors) {
      state.tokenizeCard.isError = true
      state.tokenizeCard.isLoading = false

      return { isSuccess: false, error: response }
    }

    state.tokenizeCard.isSuccess = true
    state.tokenizeCard.isLoading = false

    return { isSuccess: true, response: responseData }
  },
  async renovation () {
    state.renovation.isSuccess = false
    state.renovation.isLoading = true
    state.renovation.error = undefined

    const response = await CheckoutApi.renovation()

    if (response.ok) {
      state.renovation.isSuccess = true
      state.renovation.data = response.data
      return { isSuccess: true, data: response.data }
    }

    if (response.error) {
      state.renovation.error = response

      return { isSuccess: false, error: state.renovation.error }
    }

    state.renovation.isLoading = false
  },
  /**
   *
   * @param payload
   *
   */
  async checkInstallments (payload) {
    state.checkInstallments.isSuccess = false
    state.checkInstallments.isLoading = true

    const response = await CheckoutApi.checkInstallments(payload)

    if (response?.errors) {
      state.checkInstallments.isError = true
      state.checkInstallments.isLoading = false
      state.checkInstallments.firtsLoading = false

      return { isSuccess: false, error: response }
    }

    state.checkInstallments.firtsLoading = false
    state.checkInstallments.isSuccess = true
    state.checkInstallments.isLoading = false

    return { isSuccess: true, response }
  },
  async payment (payload) {
    state.payment.isSuccess = false
    state.payment.isLoading = true

    const response = await CheckoutApi.payment(payload)

    if (response?.ok) {
      state.payment.data = response.data
      state.payment.isSuccess = true
      state.payment.isLoading = false

      return { isSuccess: true, data: response.data }
    }

    state.payment.error = response
    state.payment.isSuccess = false
    state.payment.isLoading = false

    return { isSuccess: false, error: state.payment.error }
  },
  async defaultCardPlan ({ id, updateSubscriptionBody }) {
    state.defaultCardPlan.isSuccess = false
    state.defaultCardPlan.isLoading = true
    state.defaultCardPlan.isError = undefined

    const response = await updateSubscription(id, updateSubscriptionBody)

    if (response.error) {
      state.defaultCardPlan.isError = response
      state.defaultCardPlan.isLoading = false

      return { isSuccess: false, error: state.defaultCardPlan.isError }
    }

    state.defaultCardPlan.isLoading = false
    state.defaultCardPlan.isSuccess = true
    return { isSuccess: true }
  },
}

export { state as checkoutStore }
