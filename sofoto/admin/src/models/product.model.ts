type ListProducts = WithMeta<
	Array<{
		id: number
		name: string
		price: number
		daysToDeliver: number
		size: string
		type: string
	}>
>

type ListRequest = {
	page: number
	search?: string
	perPage?: string
}

interface EditProduct {
	id: number
	body: {
		price?: number
		daysToDeliver?: number
	}
}

interface Create {
	price: number
	daysToDeliver: number
}

export type { ListProducts, ListRequest, EditProduct, Create }
