'use client'
import React, { useState, useEffect } from 'react'

import { PREVIEW_URL } from '@/constants/appConfig'

import * as S from './styles'
import { OrderProductType } from '@/models/order.model'

function ImageOrderPhisicalProduct(item: OrderProductType) {
	const [orientation, setOrientation] = useState('')

	useEffect(() => {
		const img = new Image()
		img.src =
			item.type === 'bought_image'
				? `${PREVIEW_URL}${item.image?.previewLink}`
				: item.imageUrl

		img.onload = () => {
			const width = img.width
			const height = img.height

			if (width > height) {
				setOrientation('Horizontal')
			} else {
				setOrientation('Vertical')
			}
		}
	}, [item])

	return (
		<S.InfoItemContainer>
			{item.imageUrl ? (
				<S.ImageUnit alt='image' src={item.imageUrl} />
			) : (
				<S.ImageUnit
					alt='image'
					src={`${PREVIEW_URL}${item?.image?.previewLink}`}
				/>
			)}

			<S.WrapperDescription>
				<S.BoxTitleTag>
					<S.TextDescription>
						<span>{item.product.name}</span>
					</S.TextDescription>
				</S.BoxTitleTag>
				<S.TextDescription>
					<span>Posição: </span>
					{orientation}
				</S.TextDescription>
				{item.product.subTypeId !== 3 && (
					<S.TextDescription>
						<span>Tamanho: </span>
						{item.product.size}cm
					</S.TextDescription>
				)}
			</S.WrapperDescription>
		</S.InfoItemContainer>
	)
}

export default ImageOrderPhisicalProduct
