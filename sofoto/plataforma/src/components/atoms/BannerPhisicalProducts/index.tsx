'use client'

import React, { useEffect, useState } from 'react'

import * as S from './styles'
import Image from 'next/image'
import Link from 'next/link'
import Button from '../Button'
import ProductsService from '@/services/productService'
import { ProdutType } from '@/models/product.model'
import bannerImage from '../../../../public/images/PhisicalProducts/banner-phisical.png'
export const BannerPhisicalProducts = () => {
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
					width={137}
					height={77}
					alt={'imagem do banner'}
				/>
			)}
			{isFrame ? (
				<h3>
					Existem <strong>2 tipos de quadros,</strong> qual deles você gostaria?
				</h3>
			) : (
				<h2>
					Hey!!!! Bora transformar sua foto num{' '}
					<strong>Troféu ou Quadro?!</strong>
				</h2>
			)}
			{isFrame && (
				<div style={{ display: 'flex' }}>
					<Image
						src='/images/PhisicalProducts/frame-sel.png'
						width={115}
						height={109}
						alt={'Quadro normal'}
					/>
					<Image
						src='/images/PhisicalProducts/frame-sel2.png'
						width={115}
						height={109}
						alt={'Quadro slim'}
					/>
				</div>
			)}
			{isFrame ? (
				<S.ButtonWrap>
					<Link
						href={`/produtos-fisicos/quadro?slug=${
							listProducts.find((item) => item.subTypeId === 1)?.slug
						}&orderId=all`}
					>
						<Button>Moldura Padrão</Button>
					</Link>

					<Link
						href={`/produtos-fisicos/quadro-slim?slug=${
							listProducts.find((item) => item.subTypeId === 2)?.slug
						}&orderId=all`}
					>
						<Button green>Moldura Slim</Button>
					</Link>
				</S.ButtonWrap>
			) : (
				<S.ButtonWrap>
					<Link
						href={`/produtos-fisicos/trofeu?slug=${
							listProducts.find((item) => item.subTypeId === 3)?.slug
						}&orderId=all`}
					>
						<Button>Trofeu</Button>
					</Link>

					<Button
						green
						onClick={() => {
							setIsframe(true)
						}}
					>
						Quadro
					</Button>
				</S.ButtonWrap>
			)}
		</S.BannerContainer>
	)
}
