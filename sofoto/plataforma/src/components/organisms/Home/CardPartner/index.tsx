'use client'

import Link from 'next/link'
import * as S from './styles'

type CardPartnerProps = {
	name: string
	photographer: string
	address: string
	link: string
	logo?: string
}

/* const LabelCard = (statusName: string) => {
	return (
		<S.LabelCardContainer>
			<S.LabelSVG
				xmlns='http://www.w3.org/2000/svg'
				width='116'
				height='85'
				viewBox='0 0 116 85'
				fill='none'
			>
				<path
					className='path1'
					d='M6.74718 58.8774L18.4539 74.8312L18.443 34.3594L7.7055 23.8155L6.74718 58.8774Z'
					fill='#0A0909'
				/>
				<path
					className='path2'
					d='M107.751 59.912L7.8733 59.0822C6.8144 59.0734 6.0002 58.2054 6.02995 57.1171L6.87779 26.0971C6.90907 24.9527 7.8579 24.0075 8.97169 24.0112L107.342 24.3383C108.368 24.3417 109.174 25.1528 109.196 26.2034L109.855 57.7263C109.88 58.9109 108.907 59.9216 107.751 59.912Z'
					fill='#333333'
				/>
			</S.LabelSVG>
			<span>{statusName}</span>
		</S.LabelCardContainer>
	)
} */

export function CardPartner({
	address,
	photographer,
	name,
	link,
	logo,
}: CardPartnerProps) {
	return (
		<Link target='_blank' href={`/${link}`}>
			<S.ContainerCard>
				{/* 	{LabelCard(statusName)} */}

				<S.ImagePartner
					src={logo}
					title='Imagem do parceiro'
					crossOrigin='anonymous'
				/>
				<S.InfoCardPartner>
					<S.Title>{name}</S.Title>
					{photographer && <S.Desc>Fotografo: {photographer}</S.Desc>}
					{address && <S.Desc>Endereço: {address}</S.Desc>}
				</S.InfoCardPartner>
			</S.ContainerCard>
		</Link>
	)
}
