import { proxy } from 'valtio'

interface CartRefresh {
	refresh: number
}

const store = proxy<CartRefresh>({
	refresh: 0,
})

const actions = {
	get: () => {
		return store.refresh
	},
	set: () => {
		store.refresh = store.refresh + 1
	},
}

export { store as cartRefreshStore, actions as cartRefreshActions }
