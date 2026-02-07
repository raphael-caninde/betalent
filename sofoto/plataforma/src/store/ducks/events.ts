import { proxy, snapshot } from 'valtio'

interface Event {
	id: number
	slug: string
	teamId: number
	isPublished: number
	title: string
	occurredAt: string
	createdAt: string
	updatedAt: string
}

interface ListEventState {
	listEvent: Array<Event>
}

const store = proxy<ListEventState>({
	listEvent: [],
})

const actions = {
	get: () => {
		return snapshot(store.listEvent)
	},
	add: (event: Event) => {
		store.listEvent.push(event)
	},
	removeAll: () => {
		store.listEvent = []
	},
	addAll: (events: Array<Event>) => {
		store.listEvent = events
	},
}

interface EventLandinPage {
	selectedEvent: string
}

const storeLP = proxy<EventLandinPage>({
	selectedEvent: '',
})

const actionsLP = {
	get: () => {
		return storeLP.selectedEvent
	},
	add: (event: string) => {
		storeLP.selectedEvent = event
	},
	removeAll: () => {
		storeLP.selectedEvent = ''
	},
}

export { store as eventList, actions as eventActions, storeLP, actionsLP }
