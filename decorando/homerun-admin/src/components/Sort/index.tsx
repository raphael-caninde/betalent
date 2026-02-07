import React from 'react'

import { AdjustmentsIcon } from '@heroicons/react/outline'
import { SortAscendingIcon, SortDescendingIcon } from '@heroicons/react/solid'
import { Order } from '@models/order.model'

interface SortProps {
	order: Order
}

export default function Sort({ order }: SortProps) {
	if (!order) {
		return <AdjustmentsIcon width={15} height={15} />
	}

	return order === 'asc' ? (
		<SortAscendingIcon width={15} height={15} />
	) : (
		<SortDescendingIcon width={15} height={15} />
	)
}
