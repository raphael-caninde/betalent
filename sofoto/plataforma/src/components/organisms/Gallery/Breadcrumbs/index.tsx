'use client'

import * as S from './styles'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
interface BreadcrumbsProps {
	subType: string
	eventDate: string
}
export default function Breadcrumbs({ subType, eventDate }: BreadcrumbsProps) {
	const params = useParams()
	const router = useRouter()
	const searchParams = useSearchParams()!
	const type = searchParams.get('mainType')

	const genericType = searchParams.get('genericType')
	const crumbs = [type, subType, genericType]
	const lastIndex = crumbs.findLastIndex((item) => item != null && item != '')

	function formatDate(dataStr: string) {
		if (!dataStr) {
			return
		}
		return dataStr.replace(/^(\d{2})(\d{2})(\d{4})$/, '$1/$2/$3')
	}
	return (
		<S.StyledSection>
			<S.StyledContainer>
				<S.Text>
					Evento{' '}
					{eventDate
						? eventDate
						: formatDate(searchParams.get('event') as string)}
				</S.Text>

				{crumbs.map((item, index) => {
					if (item) {
						return (
							<>
								<S.ArrowRight name='chevron-up' width={10} height={10} />
								<S.Text bold={index === lastIndex}>{item}</S.Text>
							</>
						)
					}
				})}
			</S.StyledContainer>
		</S.StyledSection>
	)
}
