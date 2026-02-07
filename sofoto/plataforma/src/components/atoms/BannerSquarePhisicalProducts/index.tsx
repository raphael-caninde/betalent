import React, { useEffect, useState } from 'react'

import * as S from './styles'
import Image from 'next/image'
import Link from 'next/link'
import Button from '../Button'
import { ProdutType } from '@/models/product.model'
import ProductsService from '@/services/productService'
import bannerImage from '../../../../public/images/PhisicalProducts/banner-phisical.png'
type BannerSquarePhisicalProducts = {
	orderId: string
}

export const BannerSquarePhisicalProducts = ({
	orderId,
}: BannerSquarePhisicalProducts) => {
	const [isFrame, setIsframe] = useState(false)
	const [listProducts, setListProducts] = useState<Array<ProdutType>>([])

	const getAllProducts = async () => {
		const { response } = await ProductsService.getProductsSell()

		if (response) {
			setListProducts(response)
		}
	}

	useEffect(() => {
		getAllProducts()
	}, [])

	return (
		<S.BannerContainer>
			{!isFrame && (
				<img
					src={bannerImage.src}
					width={363}
					height={189}
					alt={'imagem do banner'}
				/>
			)}

			{isFrame ? (
				<h3>
					Existem <strong>2 tipos de quadros,</strong> qual deles você gostaria?
				</h3>
			) : (
				<h2>
					Que tal transformar sua foto em um lindo{' '}
					<strong>troféu ou quadro?</strong>
				</h2>
			)}

			{isFrame && (
				<S.ContainerFrameImage>
					<div>
						<Image
							src='/images/PhisicalProducts/frame-banner-1.png'
							width={156}
							height={117}
							sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
							alt={'Quadro normal'}
						/>
						<p>Com vidro</p>
					</div>

					<div>
						<Image
							src='/images/PhisicalProducts/frame-banner-2.png'
							width={156}
							height={117}
							alt={'Quadro slim'}
						/>
						<p>Sem vidro</p>
					</div>
				</S.ContainerFrameImage>
			)}

			{isFrame ? (
				<S.ButtonFrameWrap>
					<Link
						href={`/produtos-fisicos/quadro?slug=${
							listProducts.find((item) => item.subTypeId === 1)?.slug
						}&orderId=${orderId}`}
					>
						<Button>Moldura Padrão</Button>
					</Link>

					<Link
						href={`/produtos-fisicos/quadro-slim?slug=${
							listProducts.find((item) => item.subTypeId === 2)?.slug
						}&orderId=${orderId}`}
					>
						<Button green>Moldura Slim</Button>
					</Link>
				</S.ButtonFrameWrap>
			) : (
				<S.ButtonWrap>
					<Link
						href={`/produtos-fisicos/trofeu?slug=${
							listProducts.find((item) => item.subTypeId === 3)?.slug
						}&orderId=${orderId}`}
					>
						<Button green>Trofeu</Button>
					</Link>

					<Button
						onClick={() => {
							setIsframe(true)
						}}
					>
						Quadro
					</Button>
				</S.ButtonWrap>
			)}

			{isFrame && <p>Selecione um deles para prosseguir</p>}
		</S.BannerContainer>
	)
}
