import { DefaultLink } from '@/components/atoms'

import * as S from './styles'

const logo = '/images/logo.png'

export default function Cadastro() {
	return (
		<S.StyledSection>
			<S.PhotoWrapper>
				<div>
					Suas fotos pilotando em <span> alta qualidade!</span>
				</div>
			</S.PhotoWrapper>
			<S.CustomLink href='/'>
				<S.ImageLogo src={logo} alt='Logo' width={162} height={107} />
			</S.CustomLink>
			<S.LoginWrapper>
				<S.Title>Entrar</S.Title>
				<S.FormWrapper>
					<S.PasswordWrapper>
						<S.Label>
							Nome
							<S.InputStyled placeholder='Digite seu nome...' />
						</S.Label>
						<S.Label>
							Telefone
							<S.InputStyled placeholder='Digite seu telefone...' />
						</S.Label>
					</S.PasswordWrapper>
					<S.Label>
						Email
						<S.InputStyled placeholder='Digite seu email...' />
					</S.Label>
					<S.PasswordWrapper>
						<S.Label>
							Senha
							<S.InputStyled placeholder='Digite sua senha...' />
						</S.Label>
						<S.Label>
							Confirmar senha
							<S.InputStyled placeholder='Confirme sua senha...' />
						</S.Label>
					</S.PasswordWrapper>

					<S.LoginButton>Entrar</S.LoginButton>
				</S.FormWrapper>
				{/* <S.SocialLinks>
					<div>
						<Divider /> Ou cadastre-se com <Divider />
					</div>
					<div>
						<Button>G</Button>
						<Button>F</Button>
						<Button>A</Button>
					</div>
				</S.SocialLinks> */}
				<S.FooterLinks>
					<div>
						Já tem conta?
						<DefaultLink loginlinks={true} href='/entrar'>
							Entrar
						</DefaultLink>
					</div>
				</S.FooterLinks>
			</S.LoginWrapper>
		</S.StyledSection>
	)
}
