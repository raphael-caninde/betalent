import { proxy } from 'valtio'

import { authActions, authStore } from './ducks/auth'
import { cartActions, cartStore } from './ducks/cart'
import { cartRefreshActions, cartRefreshStore } from './ducks/cartRefresh'

export const globalStore = proxy({
	auth: authStore,
	cart: cartStore,
	cartRefresh: cartRefreshStore,
})

export const globalActions = proxy({
	auth: authActions,
	cart: cartActions,
	cartRefresh: cartRefreshActions,
})
