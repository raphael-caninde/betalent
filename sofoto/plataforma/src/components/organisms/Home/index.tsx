'use client'

import { Container, LoadingAnimation } from '@/components/atoms'
import Image from 'next/image'

import * as S from './styles'
import { CardPartner } from './CardPartner'
import { useEffect, useState } from 'react'
import EventService from '@/services/eventService'
import { TeamModel } from '@/models'

export default function Home() {
	const [isLoading, setIsLoading] = useState<boolean>(true)
	const [teamsReponse, setTeamsReponse] = useState<TeamModel.TeamsResponse>()

	useEffect(() => {
		const getAllTeams = async () => {
			const teams = await EventService.getTeams()
			setTeamsReponse(teams)
			setIsLoading(false)
		}

		getAllTeams()
	}, [])

	return (
		<>
			<S.StyledSection>
				<Container>
					<S.CustomLink href='/'>
						<img
							className='logo1'
							src='/images/logo-white-2.png'
							alt='Logo'
							width={174}
							height={107}
						/>
						<img
							className='logo2'
							src='/images/logo-dark-2.svg'
							alt='Logo'
							width={67}
							height={32}
						/>
					</S.CustomLink>

					<S.IlustratorImage
						src='/images/Home/ilustration.svg'
						alt='Ilustration'
						width={577}
						height={504}
					/>

					<S.BgItems1
						src='/images/Home/BGItens.png'
						alt='bgItems'
						width={122}
						height={102}
					/>
					<S.BgItems2
						src='/images/Home/BGItens.png'
						alt='bgItems'
						width={122}
						height={102}
					/>
					<S.BgItems3
						src='/images/Home/BGItens.png'
						alt='bgItems'
						width={71}
						height={57}
					/>

					<S.Wrapper>
						<div>
							<S.Title>
								Para fotógrafos que querem vender <strong>MAIS</strong> e{' '}
								<strong>MELHOR!</strong>
							</S.Title>

							<S.ButtonWrapper>
								<S.ButtomLink
									href='https://forms.gle/TGCYH98x88wRGBkC8'
									target='_blank'
								>
									<S.ButtonBuy>Quero vender + fotos</S.ButtonBuy>
								</S.ButtomLink>
							</S.ButtonWrapper>
						</div>
					</S.Wrapper>

					<S.PartnerSection>
						<S.InfoPartner>
							<S.SubTitle>Parceiros</S.SubTitle>
							<S.SubTitleContainer>
								<svg
									xmlns='http://www.w3.org/2000/svg'
									width='1138'
									height='2'
									viewBox='0 0 1138 2'
									fill='none'
								>
									<path
										d='M0 1H1149'
										stroke='#FF7366'
										strokeDasharray='14 14'
									/>
								</svg>
							</S.SubTitleContainer>
						</S.InfoPartner>

						{isLoading && <LoadingAnimation />}

						<S.WrapperPartner>
							{teamsReponse &&
								teamsReponse?.formattedTeams.map(
									({ name, slug, logoUrl, mainPhotographer, teamAddress }) => (
										<CardPartner
											key={name}
											name={name}
											photographer={mainPhotographer}
											address={teamAddress || ''}
											link={slug}
											logo={logoUrl}
										/>
									)
								)}
						</S.WrapperPartner>
					</S.PartnerSection>
				</Container>
			</S.StyledSection>

			<S.RightsBox>
				<S.RightsContainer>
					Todos os Direitos Reservados ® - 2023
				</S.RightsContainer>
			</S.RightsBox>
		</>
	)
}
