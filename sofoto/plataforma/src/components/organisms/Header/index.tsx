'use client'

import { useEffect, useState } from 'react'

import { useSession, signOut } from 'next-auth/react'
import { useParams } from 'next/navigation'

import {
	CartButton,
	Container,
	DefaultLink,
	Icon,
	StyledPopover,
	Typography,
} from '../../atoms'
import * as S from './styles'

const logo = '/images/logo-white-new.png'

const popoverLinks = [
	/* { label: 'Minhas fotos', href: '/minhas-fotos', nameIcon: 'menu-picture' }, */
	{ label: 'Meus pedidos', href: '/minhas-compras', nameIcon: 'menu-order' },
	{ label: 'Meu perfil', href: '/perfil', nameIcon: 'menu-perfil' },
	{ label: 'Alterar senha', href: '/recuperar-senha', nameIcon: 'menu-lock' },
]

function Header() {
	const [isOpen, setIsOpen] = useState(false)
	const params = useParams()

	const handleClick = () => {
		setIsOpen(!isOpen)
	}

	const closeMobileMenu = () => setIsOpen(false)

	const { data: session } = useSession()

	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden'
		} else {
			document.body.style.overflow = 'auto'
		}
	}, [isOpen])

	return (
		<>
			<S.HeaderStyled>
				<Container>
					<S.NavIcons>
						<S.LogoContainer>
							<S.MobileIcon onClick={handleClick}>
								{isOpen ? (
									<S.CloseIcon name='close-menu' width='50' height='43' />
								) : (
									<S.HamburguerIcon
										name='menu-hamburguer'
										width='50px'
										height='43px'
									/>
								)}
							</S.MobileIcon>

							<S.LogoLink href='/' onClick={closeMobileMenu}>
								<S.LogoImage src={logo} alt='Logo' width={97} height={46} />
							</S.LogoLink>
						</S.LogoContainer>
						<S.WrapperLinks>
							<li>
								<DefaultLink headerlinks href='/eunagarupa/galeria'>
									Home
								</DefaultLink>
							</li>
							{params.slug && (
								<li>
									<DefaultLink headerlinks href={`/${params.slug}/galeria`}>
										Galeria
									</DefaultLink>
								</li>
							)}

							<li>
								<DefaultLink headerlinks href='https://www.eunagarupa.com.br/duvidas-frequentes' target="_blank" rel="noopener noreferrer">
									Dúvidas Frequentes
								</DefaultLink>
							</li>
						</S.WrapperLinks>
					</S.NavIcons>

					<S.CartContainer>
						<CartButton />
					</S.CartContainer>

					<S.NavWrapper>
						{/* <DefaultLink href='/'>
							<Icon name='alert' title='alert' width='32px' height='32px' />
						</DefaultLink> */}
						<CartButton />
						{session ? (
							<StyledPopover links={popoverLinks}>
								<div>
									<S.WrapperProfile style={{ cursor: 'pointer' }}>
										{session.user.profilePicture ? (
											<S.AvatarImg
												title='Imagem do usuário'
												src={session.user.profilePicture}
											/>
										) : (
											<Icon
												name='avatar'
												title='avatar'
												width='49px'
												height='49px'
											/>
										)}
										<S.TextWrapper>
											<Typography.Body small='true' color='#FAFAFA'>
												{session.user?.name}
											</Typography.Body>
											<S.WrapperProfile>
												<Typography.Body size='12px' color='#FAFAFA'>
													{session.user?.email}
												</Typography.Body>
												<S.StyledIcon
													name='arrow-down'
													title='arrow-down'
													width='20px'
													height='20px'
												/>
											</S.WrapperProfile>
										</S.TextWrapper>
									</S.WrapperProfile>
								</div>
							</StyledPopover>
						) : (
							<DefaultLink href='/entrar' onClick={handleClick}>
								<S.WrapperProfile style={{ cursor: 'pointer' }}>
									<Icon
										name='avatar'
										title='avatar'
										width='52px'
										height='50px'
									/>
									<S.TextWrapper>
										<Typography.Body small='true' color='#FAFAFA'>
											Entrar Agora
										</Typography.Body>
										<S.WrapperProfile>
											<Typography.Body size='12px' color='#FAFAFA'>
												Não possui uma conta? Cadastre-se!
											</Typography.Body>
											<S.StyledIcon
												name='arrow-down'
												title='arrow-down'
												width='20px'
												height='20px'
											/>
										</S.WrapperProfile>
									</S.TextWrapper>
								</S.WrapperProfile>
							</DefaultLink>
						)}
					</S.NavWrapper>
				</Container>
				<S.MenuContainer open={isOpen}>
					{session ? (
						<S.ProfileMobileLogged>
							<S.MobileBox>
								{session.user.profilePicture ? (
									<S.AvatarImg
										title='Imagem do usuário'
										src={session.user.profilePicture}
									/>
								) : (
									<Icon
										name='avatar'
										title='avatar'
										width='49px'
										height='49px'
									/>
								)}
								<S.TextWrapper>
									<Typography.Body small='true' color='#000'>
										{session.user?.name}
									</Typography.Body>
									<S.WrapperProfile>
										<Typography.Body size='12px' color='#000'>
											{session.user?.email}
										</Typography.Body>
									</S.WrapperProfile>
								</S.TextWrapper>
							</S.MobileBox>
							{/* 	<S.MenuItemsLogged>
								<Icon name='menu-picture' width='21' height='20' />
								<DefaultLink href='/minhas-fotos'>Minhas fotos</DefaultLink>
							</S.MenuItemsLogged> */}
							<S.MenuItemsLogged>
								<Icon name='menu-order' width='21' height='20' />
								<DefaultLink href='/minhas-compras'>Meus pedidos</DefaultLink>
							</S.MenuItemsLogged>
							{/* <S.MenuItemsLogged>
								<Icon name='menu-heart' width='21' height='20' />
								<DefaultLink href='/'>Favoritos</DefaultLink>
							</S.MenuItemsLogged> */}
							<S.MenuItemsLogged>
								<Icon name='menu-perfil' width='21' height='20' />
								<DefaultLink href='/perfil'>Perfil</DefaultLink>
							</S.MenuItemsLogged>
							<S.MenuItemsLogged>
								<Icon name='menu-lock' width='21' height='20' />
								<DefaultLink href='/recuperar-senha'>Alterar senha</DefaultLink>
							</S.MenuItemsLogged>
							<S.MenuItemsLogged
								onClick={() => {
									signOut()
									closeMobileMenu()
								}}
							>
								<Icon name='menu-logout' width='21' height='20' />
								<S.TextLogout>Sair</S.TextLogout>
							</S.MenuItemsLogged>
						</S.ProfileMobileLogged>
					) : (
						<S.ProfileMobile>
							<S.MobileBoxLink href='/entrar' onClick={handleClick}>
								<Icon name='avatar' title='avatar' width='52px' height='50px' />
								<S.TextWrapper>
									<Typography.Body small='true' color='#000'>
										Entrar Agora
									</Typography.Body>
									<S.WrapperProfile>
										<Typography.Body size='12px' color='#000'>
											Não possui uma conta? Cadastre-se!
										</Typography.Body>
									</S.WrapperProfile>
								</S.TextWrapper>
							</S.MobileBoxLink>
						</S.ProfileMobile>
					)}
					<S.MenuItems>
						<DefaultLink href='/' onClick={handleClick}>
							Home
						</DefaultLink>
					</S.MenuItems>
					<S.MenuItems>
						{params.slug && (
							<DefaultLink
								href={`/${params.slug}/galeria`}
								onClick={handleClick}
							>
								Galeria
							</DefaultLink>
						)}
					</S.MenuItems>
					<S.MenuItems>
						<DefaultLink href='https://www.eunagarupa.com.br/duvidas-frequentes' target="_blank" rel="noopener noreferrer">
							Dúvidas frequentes
						</DefaultLink>
					</S.MenuItems>
				</S.MenuContainer>
			</S.HeaderStyled>
		</>
	)
}

export default Header
