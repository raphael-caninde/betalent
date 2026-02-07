import { DefaultLink, Icon } from '@/components/atoms'

import * as S from './styles'

const logo = '/images/logo-dark-footer.png'

export default function Footer() {
	return (
		<S.FooterStyled>
			<S.SocialBox>
				<S.SocialContainer>
					<DefaultLink href='/'>
						<img src={logo} alt='Logo' width={129} height={86} />
					</DefaultLink>
					<S.NavWrapper>
						<li>
							<DefaultLink footerlinks href='https://www.eunagarupa.com.br/duvidas-frequentes' target="_blank" rel="noopener noreferrer">
								Dúvidas frequentes
							</DefaultLink>
						</li>
						<li>
							<a href='mailto:sofotobr@gmail.com'>Fale conosco</a>
							{/* <a footerlinks='true' href='mailto:sofotobr@gmail.com'>
								Fale conosco
							</a> */}
						</li>
					</S.NavWrapper>
					<S.IconWrapper>
						<a href='/' target='_blank' rel='noreferrer'>
							<Icon name='youtube' title='youtube' height='17px' width='25px' />
						</a>
						<a href='/' target='_blank' rel='noreferrer'>
							<Icon name='twitter' title='twitter' height='22px' width='27px' />
						</a>
						<a href='/' target='_blank' rel='noreferrer'>
							<Icon
								name='facebook'
								title='facebook'
								height='25px'
								width='14px'
							/>
						</a>
						<a href='/' target='_blank' rel='noreferrer'>
							<Icon
								name='instagram'
								title='instagram'
								height='25px'
								width='25px'
							/>
						</a>
					</S.IconWrapper>
				</S.SocialContainer>
			</S.SocialBox>
			<S.RightsBox>
				<S.RightsContainer>
					Todos os Direitos Reservados ® - 2023
				</S.RightsContainer>
			</S.RightsBox>
		</S.FooterStyled>
	)
}
