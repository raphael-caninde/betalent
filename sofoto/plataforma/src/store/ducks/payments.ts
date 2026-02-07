import { proxy, snapshot } from 'valtio'

interface EventLandinPage {
	orderPayment: Array<number>
}

const store = proxy<EventLandinPage>({
	orderPayment: [],
})

const actions = {
	get: () => {
		return snapshot(store.orderPayment)
	},
	set: (order: number) => {
		store.orderPayment.push(order)
	},
	removeAll: () => {
		store.orderPayment = []
	},
}

export { store as paymentStore, actions as paymentActions }
