import {
	checkIf30DaysPassed,
	checkIf60DaysPassed,
} from '@/helpers/dateOldEvent'
import { GalleryModel } from '@/models'
import { PriceProps } from '@/models/price.model'
import { toast } from 'react-hot-toast'
import { proxy } from 'valtio'

export interface CartProp {
	type: 'combo' | 'image'
	id: number
	image: Array<GalleryModel.Image>
	value: number
	group: string | null
	takenAt: string
	eventId: number
}

interface CartListState {
	listCartItems: Array<CartProp>
}

let storedState
if (typeof window !== 'undefined') {
	storedState = localStorage.getItem('cartStore')
}

const initialState: CartListState = storedState
	? JSON.parse(storedState)
	: { listCartItems: [] }

const store = proxy<CartListState>(initialState)

const actions = {
	get: ({
		imagePrice,
		imageComboPrice,
		imagePackPrice,
		oldImagePrice = 29,
		sixthyDaysImagePackPrice,
		sixthyDaysImageComboPrice,
	}: PriceProps) => {
		const cart60Days = store.listCartItems.filter(
			(i) => i.type === 'image' && checkIf60DaysPassed(i.takenAt)
		)

		const cart60Trated = cart60Days.map((item) => {
			const itemsWithSameEvent = cart60Days.filter(
				(i) => i.eventId === item.eventId
			)
			const itemIndex = itemsWithSameEvent.findIndex((i) => i.id === item.id)

			if (itemIndex !== -1) {
				item.value =
					itemIndex === 0
						? oldImagePrice
						: itemsWithSameEvent.length > 4
						? sixthyDaysImageComboPrice
						: sixthyDaysImagePackPrice
			}

			return item
		})

		const cartNormal = store.listCartItems
			.filter((i) => !checkIf60DaysPassed(i.takenAt) && i.type === 'image')
			.map((item) => {
				if (item.type === 'image') {
					const itemsWithSameGroup = store.listCartItems.filter(
						(i) =>
							i.type === 'image' &&
							i.group === item.group &&
							item.group !== null
					)
					const itemIndex = itemsWithSameGroup.findIndex(
						(i) => i.id === item.id
					)

					if (itemIndex !== -1) {
						item.value =
							itemIndex === 0
								? checkIf30DaysPassed(item.takenAt)
									? oldImagePrice
									: imagePrice
								: itemsWithSameGroup.length > 4
								? imageComboPrice
								: imagePackPrice
					}
				}

				return item
			})

		const cartCombo = store.listCartItems.filter((i) => i.type !== 'image')

		return cart60Trated.concat(cartNormal).concat(cartCombo)
	},
	add: (cart: CartProp) => {
		if (cart.type === 'combo' && cart.group) {
			const existingGroupItems = store.listCartItems.filter(
				(item) => item.group === cart.group
			)

			if (existingGroupItems.length > 0) {
				toast.success('Itens do grupo removidos!', {
					position: 'bottom-right',
				})

				store.listCartItems = store.listCartItems.filter(
					(item) => item.group !== cart.group
				)
			}
		}

		const existingItemIndex = store.listCartItems.findIndex((item) => {
			if (item.type === 'combo') {
				const find = !!item.image.find((imageId) => imageId.id === cart.id)?.id
					? true
					: false

				return find
			} else {
				return item.id === cart.id
			}
		})

		if (existingItemIndex !== -1) {
			if (cart.type === 'combo') {
				toast.success('Item substituído no carrinho!', {
					position: 'bottom-right',
				})
				store.listCartItems[existingItemIndex] = cart
			} else {
				toast.success('Item no carrinho!', {
					position: 'bottom-right',
				})
			}
		} else {
			store.listCartItems.push(cart)
			toast.success('Obrigado por adicionar o item ao carrinho!', {
				position: 'bottom-right',
			})
		}

		saveStateToLocalStorage()
	},

	remove: (id: number) => {
		store.listCartItems = store.listCartItems.filter(function (idImage) {
			return idImage.id !== id
		})
		toast.success('Item removido do carrinho!', {
			position: 'bottom-right',
		})
		saveStateToLocalStorage()
	},
	removeAll: () => {
		store.listCartItems = []
		toast.success('Item removido do carrinho!', {
			position: 'bottom-right',
		})
		saveStateToLocalStorage()
	},
}

function saveStateToLocalStorage() {
	if (typeof window !== 'undefined') {
		localStorage.setItem('cartStore', JSON.stringify(store))
	}
}

export { store as cartStore, actions as cartActions }
