'use client'
import React, { useState, useEffect } from 'react'

import { PREVIEW_URL } from '@/constants/appConfig'

import * as S from './styles'
import { OrderProductType } from '@/models/order.model'

function ImageInfoPhisicalProduct(item: OrderProductType) {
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
				setOrientation('horizontal')
			} else {
				setOrientation('vertical')
			}
		}
	}, [item])

	return (
		<>
			<S.ContainerImageSend>
				<div
					style={{
						position: 'relative',
						width: 'fit-content',
					}}
				>
					{item?.product?.subTypeId === 3 ? (
						<S.TextDescription>Troféu personalizado</S.TextDescription>
					) : (
						<S.TextDescription>Quadro personalizado</S.TextDescription>
					)}
					<div style={{ display: 'flex', gap: '8px' }}>
						<S.ImageSend
							src={
								item.type === 'bought_image'
									? `${PREVIEW_URL}${item.image?.previewLink}`
									: item.imageUrl
							}
							title='image'
						/>

						<S.ContainerInfoImageSend>
							<S.TextImageSend>Foto escolhida</S.TextImageSend>

							{item?.product?.size && (
								<S.InfoImageSend>
									{(item?.product?.subTypeId === 1 ||
										item?.product?.subTypeId === 2) &&
										`Quadro na ${orientation}`}
									{'  '}
									{item.product.size}
								</S.InfoImageSend>
							)}
						</S.ContainerInfoImageSend>
					</div>
				</div>
			</S.ContainerImageSend>
		</>
	)
}

export default ImageInfoPhisicalProduct
