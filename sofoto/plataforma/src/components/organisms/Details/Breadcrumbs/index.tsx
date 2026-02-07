'use client'

import * as S from './styles'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
export default function Breadcrumbs() {
	const params = useParams()
	const router = useRouter()
	const searchParams = useSearchParams()!

	return (
		<>
			<S.StyledSection>
				<S.StyledContainer>
					<S.LinkReturn
						onClick={() => {
							router.back()
						}}
					>
						<S.ArrowLeft name='chevron-down' width={20} height={20} />
						Voltar
					</S.LinkReturn>
					<S.Wrapper>
						<S.LinkBreadcrumbs
							onClick={() => {
								router.push(
									`/${params.slug || ''}/galeria?event=${searchParams.get(
										'event'
									)}`
								)
							}}
						>
							Galeria de fotos do evento
						</S.LinkBreadcrumbs>
						<S.ArrowRight name='chevron-up' width={20} height={20} />
						<S.LinkBreadcrumbs
							onClick={() => {
								router.back()
							}}
						>
							<span>Foto - ID {params.id ? params.id : ''}</span>
						</S.LinkBreadcrumbs>
					</S.Wrapper>
				</S.StyledContainer>
				<S.StyledContainerMobile>
					<S.LinkReturn
						onClick={() => {
							router.back()
						}}
					>
						<S.ArrowLeft name='chevron-down' width={20} height={20} />
						Voltar
					</S.LinkReturn>
				</S.StyledContainerMobile>
			</S.StyledSection>
		</>
	)
}
