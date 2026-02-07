'use client'
import React, { useState, useEffect } from 'react'

import { PREVIEW_URL } from '@/constants/appConfig'
import { PhysicalProductProp } from '@/models/cart.model'
import { Icon, ModalImage } from '@/components/atoms'

import * as S from './styles'

function ImageCartPhisicalProduct(item: PhysicalProductProp) {
	const [openImageClient, setOpenImageClient] = useState<boolean>(false)
	const [selectedImage, setSelectedImage] = useState<string>('')
	const [orientation, setOrientation] = useState('')

	useEffect(() => {
		const img = new Image()
		img.src = item?.productManualImage
			? `${process.env.NEXT_PUBLIC_API_BASE_URL}/manualImages/${item.productManualImage}`
			: `${PREVIEW_URL}${item.formattedImage[0].previewLink}`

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
				<div style={{ position: 'relative', width: 'fit-content' }}>
					{item?.productManualImage ? (
						<S.ImageSend
							src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/manualImages/${item.productManualImage}`}
							title='image'
						/>
					) : (
						<S.ImageSend
							src={`${PREVIEW_URL}${item.formattedImage[0].previewLink}`}
							title='image'
						/>
					)}
					<S.ButtonMaignifier
						onClick={() => {
							setSelectedImage(
								item?.productManualImage
									? `${process.env.NEXT_PUBLIC_API_BASE_URL}/manualImages/${item.productManualImage}`
									: `${PREVIEW_URL}${item.formattedImage[0].previewLink}`
							)
							setOpenImageClient(true)
						}}
					>
						<Icon name='magnifier' width={14} height={14} />
					</S.ButtonMaignifier>
				</div>
				<S.ContainerInfoImageSend>
					<S.TextImageSend>Foto escolhida</S.TextImageSend>

					{item.product.size && (
						<S.InfoImageSend>{item.product.size}</S.InfoImageSend>
					)}

					{(item.product.subTypeId === 1 || item.product.subTypeId === 2) && (
						<S.InfoImageSend>{`Quadro na ${orientation}`}</S.InfoImageSend>
					)}
				</S.ContainerInfoImageSend>
			</S.ContainerImageSend>

			<ModalImage
				open={openImageClient}
				setIsOpen={setOpenImageClient}
				listClientImages={[selectedImage]}
				selectedImage={selectedImage}
			/>
		</>
	)
}

export default ImageCartPhisicalProduct
