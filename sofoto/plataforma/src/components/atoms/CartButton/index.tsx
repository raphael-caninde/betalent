'use client'

import React, { useEffect, useState } from 'react'
import Icon from '../Icon'
import Link from 'next/link'

import * as S from './styles'
import { useSession } from 'next-auth/react'
import CartService from '@/services/cartService'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'

const CartButton = () => {
	const [lengthCart, setlengthCart] = useState(0)
	const [mounted, setMounted] = useState(false)

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token
	const clientId = session?.user.user.id

	const { cartRefresh } = useSnapshot(globalStore)

	useEffect(() => {
		setMounted(true)
	}, [])

	async function getItemsCart() {
		try {
			if (typedSession) {
				const { response } = await CartService.getCartNotification(
					clientId,
					typedSession
				)
				setlengthCart(response.items.image.length || 0)
				setMounted(true)
			}
		} catch {
			setMounted(false)
		}
	}

	useEffect(() => {
		getItemsCart()
	}, [typedSession, cartRefresh.refresh])

	if (!mounted)
		return (
			<Link href='/carrinho'>
				<Icon name='cart-empty2' title='Carrinho' width='43px' height='43px' />
			</Link>
		)

	return (
		<Link href='/carrinho'>
			{lengthCart > 0 ? (
				<S.Container>
					<Icon name='cart-full' title='Carrinho' width='28px' height='28px' />
					<S.SpanCartItems>{lengthCart}</S.SpanCartItems>
				</S.Container>
			) : (
				<Icon name='cart-empty2' title='Carrinho' width='28px' height='28px' />
			)}
		</Link>
	)
}

export default CartButton
