'use client'

import React, { useEffect, useState } from 'react'

import * as Dialog from '@radix-ui/react-dialog'

import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'

import {
	DialogContent,
	DialogOverlay,
	DialogRoot,
	ContainerImage,
	Image,
	Tools,
	ButtonClose,
	ButtonWrapper,
	NextButton,
	PrevButton,
} from './styles'
import { Icon } from '@/components/atoms'

type PropsModal = {
	open: boolean
	setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
	selectedImage?: string | number
	listClientImages?: Array<string>
}

export const ModalImage = ({
	open,
	setIsOpen,
	selectedImage,
	listClientImages,
	...props
}: PropsModal) => {
	const [indexShowImg, setIndexShowImg] = useState<number>(0)

	const handlePrevImg = () => {
		if (listClientImages) {
			if (indexShowImg > 0) {
				setIndexShowImg((prev) => {
					return prev - 1
				})
			} else {
				setIndexShowImg(listClientImages.length - 1)
			}
		}
	}
	const handleNextImg = () => {
		if (listClientImages) {
			if (indexShowImg < listClientImages.length - 1) {
				setIndexShowImg((prev) => {
					return prev + 1
				})
			} else {
				setIndexShowImg(0)
			}
		}
	}

	useEffect(() => {
		if (selectedImage && listClientImages) {
			const newIndex = listClientImages.indexOf(String(selectedImage))

			if (newIndex !== -1) {
				setIndexShowImg(newIndex)
			}
		}
	}, [selectedImage, listClientImages])

	return (
		<DialogRoot open={open}>
			<Dialog.Portal>
				<DialogOverlay
					onClick={() => {
						setIsOpen(false)
					}}
				/>
				<DialogContent style={{ ...props }}>
					<ButtonClose
						onClick={() => {
							setIsOpen(false)
						}}
					>
						<Icon name='dismiss-20' width='32' height='32' />
					</ButtonClose>

					<ContainerImage>
						<TransformWrapper initialScale={1}>
							{({ zoomIn, zoomOut, ...rest }) => (
								<React.Fragment>
									<ButtonWrapper>
										<PrevButton onClick={handlePrevImg}>
											<Icon name='chevron-up2' width={32} height={32} />
										</PrevButton>
										<NextButton onClick={handleNextImg}>
											<Icon name='chevron-up2' width={32} height={32} />
										</NextButton>
									</ButtonWrapper>
									<TransformComponent>
										<Image
											src={listClientImages && listClientImages[indexShowImg]}
											alt='test'
										/>
									</TransformComponent>
									<Tools>
										<button onClick={() => zoomOut()}>
											<Icon name='subtract-16' width='14' height='14' />
										</button>
										<p>Amplie ou diminua a imagem.</p>
										<button onClick={() => zoomIn()}>
											<Icon name='add-16' width='14' height='14' />
										</button>
									</Tools>
								</React.Fragment>
							)}
						</TransformWrapper>
					</ContainerImage>
				</DialogContent>
			</Dialog.Portal>
		</DialogRoot>
	)
}
