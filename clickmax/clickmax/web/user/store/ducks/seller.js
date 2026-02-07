import { getBuyerPurchases, getMCCs, getSeller, getSellerBalance, updateSeller, getStatusStripeCheckoutSession, createStripeCheckoutSession } from '@/query'
import { proxy } from 'valtio'
import { cloneDeep } from 'lodash'

const initialState = {
  showSeller: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  showMCCs: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  editSeller: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    data: undefined,
  },
  showBalance: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  showBuyerPurchases: {
    isLoading: false,
    isSuccess: false,
    firstLoading: true,
    error: undefined,
    data: undefined,
  },
  refetch: false,
}

const state = proxy(initialState)

export const sellerActions = {
  async getStatusCheckout (sessionId) {
    const response = await getStatusStripeCheckoutSession({ sessionId })

    return response
  },
  async createCheckout () {
    const response = await createStripeCheckoutSession()

    return response
  },

  async getSeller () {
    state.showSeller.isSuccess = false
    state.showSeller.isLoading = true
    state.showSeller.error = undefined

    const response = await getSeller()

    if (response.error) {
      state.showSeller.error = response.error
      state.showSeller.isLoading = false
      state.showSeller.firstLoading = false
      state.showSeller.data = undefined

      return { isSuccess: false, error: state.showSeller.error }
    }

    state.showSeller.data = response
    state.showSeller.isSuccess = true
    state.showSeller.isLoading = false
    state.showSeller.firstLoading = false
    state.refetch = true

    return { isSuccess: state.showSeller.isSuccess, response }
  },

  async getMCCs () {
    state.showMCCs.isSuccess = false
    state.showMCCs.isLoading = true
    state.showMCCs.error = undefined

    const response = await getMCCs()

    if (response.error) {
      state.showMCCs.error = response.error
      state.showMCCs.isLoading = false

      return { isSuccess: false, error: state.showMCCs.error }
    }

    state.showMCCs.isSuccess = true
    state.refetch = true
    state.showMCCs.data = response
    state.showMCCs.isLoading = false
    state.showMCCs.firstLoading = false
    return { isSuccess: state.showMCCs.isSuccess, response }
  },

  async editSeller (updateSellerBody) {
    state.editSeller.isLoading = true
    state.editSeller.error = undefined
    state.editSeller.isSuccess = false

    const response = await updateSeller(updateSellerBody)

    if (response.error) {
      state.editSeller.error = response
      state.editSeller.isLoading = false

      return { isSuccess: false, error: state.editSeller.error }
    }

    state.editSeller.isSuccess = true
    state.editSeller.data = response
    state.editSeller.isLoading = false
    return { isSuccess: state.editSeller.isSuccess, response }
  },
  async getSellerBalance () {
    state.showBalance.isSuccess = false
    state.showBalance.isLoading = true
    state.showBalance.error = undefined

    const response = await getSellerBalance()

    if (response.error) {
      state.showBalance.error = response.error
      state.showBalance.isLoading = false
      state.showBalance.firstLoading = false
      state.showBalance.data = undefined

      return { isSuccess: false, error: state.showBalance.error }
    }

    state.showBalance.data = response
    state.showBalance.isSuccess = true
    state.showBalance.isLoading = false
    state.showBalance.firstLoading = false
    return { isSuccess: state.showBalance.isSuccess, response }
  },
  async getBuyerPurchases () {
    state.showBuyerPurchases.isSuccess = false
    state.showBuyerPurchases.isLoading = true
    state.showBuyerPurchases.error = undefined

    const response = await getBuyerPurchases()

    if (response.error) {
      state.showBuyerPurchases.error = response.error
      state.showBuyerPurchases.isLoading = false
      state.showBuyerPurchases.firstLoading = false
      state.showBuyerPurchases.data = undefined

      return { isSuccess: false, error: state.showBuyerPurchases.error }
    }

    state.showBuyerPurchases.data = response
    state.showBuyerPurchases.isSuccess = true
    state.showBuyerPurchases.isLoading = false
    state.showBuyerPurchases.firstLoading = false
    return { isSuccess: state.showBuyerPurchases.isSuccess, response }
  },
  reset: () => {
    const resetObj = cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },
}

export { state as sellerStore }
