'use client'

import EventService from '@/services/eventService'
import * as S from './styles'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { TeamModel } from '@/models'

export default function Hero() {
	const [teamInfo, setTeamInfo] = useState<TeamModel.TeamLogoResponse>()

	const params = useParams()
	const { slug } = params

	useEffect(() => {
		if (slug) {
			const getTeamInfo = async () => {
				const team = await EventService.showTeamInfo(slug as string)
				setTeamInfo(team)
			}

			getTeamInfo()
		}
	}, [slug])

	return (
		<S.StyledSection backgroundImage={teamInfo?.banner || ''}>
			<S.StyledContainer>
				<S.StyledContainerTitle>
					<h1>{teamInfo?.name}</h1>
					<h2>{teamInfo?.instagram}</h2>
				</S.StyledContainerTitle>
			</S.StyledContainer>
		</S.StyledSection>
	)
}
