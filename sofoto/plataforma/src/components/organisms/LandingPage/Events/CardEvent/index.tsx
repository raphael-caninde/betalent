'use client'

import * as S from './styles'
import { Icon } from '@/components/atoms'

type CardPartnerProps = {
	statusName: 'LIBERADO' | 'EM BREVE'
	name: string
	city: string
	date: string
	dateInterval: string
	link: string
	eventBannerUrl?: string
}

const LabelCard = (statusName: string) => {
	var path1Color = '#0A0909'
	var path2Color = '#333333'

	if (statusName === 'LIBERADO') {
		path1Color = '#1D8649'
		path2Color = '#219653'
	} else if (statusName === 'EM BREVE') {
		path1Color = '#D25E53'
		path2Color = '#E14551'
	}

	return (
		<S.LabelCardContainer>
			<S.LabelSVG
				xmlns='http://www.w3.org/2000/svg'
				width='116'
				height='85'
				viewBox='0 0 116 85'
				fill='none'
				path1={path1Color}
				path2={path2Color}
			>
				<path
					className='path1'
					d='M6.74718 58.8774L18.4539 74.8312L18.443 34.3594L7.7055 23.8155L6.74718 58.8774Z'
				/>
				<path
					className='path2'
					d='M107.751 59.912L7.8733 59.0822C6.8144 59.0734 6.0002 58.2054 6.02995 57.1171L6.87779 26.0971C6.90907 24.9527 7.8579 24.0075 8.97169 24.0112L107.342 24.3383C108.368 24.3417 109.174 25.1528 109.196 26.2034L109.855 57.7263C109.88 58.9109 108.907 59.9216 107.751 59.912Z'
				/>
			</S.LabelSVG>
			<span>
				{statusName === 'LIBERADO' && (
					<Icon name='check-circle-20' width={18} height={18} />
				)}
				{statusName === 'EM BREVE' && (
					<Icon name='clock-16-regular' width={18} height={18} />
				)}
				{statusName}
			</span>
		</S.LabelCardContainer>
	)
}

export function CardEvent({
	date,
	dateInterval,
	city,
	name,
	statusName,
	link,
	eventBannerUrl,
}: CardPartnerProps) {
	return (
		<S.StyledLink
			href={`/${link}`}
			as={statusName === 'LIBERADO' ? 'a' : 'div'}
		>
			<S.ContainerCard>
				{LabelCard(statusName)}
				{eventBannerUrl ? (
					<S.ImagePartner src={eventBannerUrl} title='Imagem do evento' />
				) : (
					<S.ImagePartner
						src='/images/Event/default.jpg'
						title='Imagem do evento'
					/>
				)}

				<S.InfoCardPartner>
					<S.Title>{name}</S.Title>
					{city && <S.Title>{city}</S.Title>}
					<S.Desc>
						<Icon name='calendar-ltr' width={18} height={18} /> {date}
					</S.Desc>
					{dateInterval && (
						<S.Desc>
							<Icon name='clock-16' width={18} height={18} /> {dateInterval}
						</S.Desc>
					)}
				</S.InfoCardPartner>
			</S.ContainerCard>
		</S.StyledLink>
	)
}
