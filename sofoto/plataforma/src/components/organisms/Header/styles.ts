'use client'

import { Container, DefaultLink, Icon } from '@/components/atoms'
import Image from 'next/image'
import styled from 'styled-components'
import { theme } from '@/styles/theme'

interface MenuContainerProps {
	open?: boolean
}

export const HeaderStyled = styled.header`
	width: 100%;
	height: 100px;
	display: flex;
	z-index: 999;

	background: ${theme.colors.primary5};

	/* border-bottom: 1px drop-shadow(0px 0px 5px rgba(0, 0, 0, 0.25)); */

	${Container} {
		height: inherit;
		display: flex;
		align-items: center;
		justify-content: space-between;

		@media (max-width: 1100px) {
			width: 100%;
			margin: 0px 15px;
		}
	}

	@media (max-width: 1100px) {
		height: 73px;
	}
`

export const LogoContainer = styled.div`
	display: flex;
	gap: 24.5px;
	align-items: center;
`

export const LogoLink = styled(DefaultLink)`
	display: flex;
	align-items: center;
`

export const LogoImage = styled.img`
	@media (max-width: 1100px) {
		width: 67px;
		height: 32px;
	}
`
export const CartContainer = styled.div`
	display: none;
	@media (max-width: 1100px) {
		display: block;
	}
`

export const NavIcons = styled.div`
	display: flex;
`

export const WrapperLinks = styled.ul`
	display: flex;

	margin-left: 111px;
	gap: 32px;
	align-items: center;
	list-style-type: none;

	@media (min-width: 1100px) and (max-width: 1160px) {
		gap: 20px;
	}

	@media (max-width: 1100px) {
		display: none;
	}
`

export const NavWrapper = styled.div`
	display: flex;
	align-items: center;

	gap: 40px;

	@media (max-width: 1100px) {
		display: none;
	}
`

export const WrapperProfile = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
`

export const TextWrapper = styled.div`
	padding-left: 16px;
`

export const StyledIcon = styled(Icon)`
	margin-left: 10px;
`

export const HamburguerIcon = styled(Icon)``

export const CloseIcon = styled(Icon)``

export const MobileIcon = styled.div`
	display: none;

	@media (max-width: 1100px) {
		display: flex;
		/* z-index: 9999; */
		cursor: pointer;
	}
`

export const MenuContainer = styled.ul<MenuContainerProps>`
	display: none;
	@media (max-width: 1100px) {
		display: ${({ open }) => (open ? 'flex' : 'none')};

		z-index: 999;

		flex-direction: column;
		align-items: center;

		position: absolute;
		top: 120px;
		left: 0;
		width: 100%;
		height: 100%;
		min-height: calc(100vh - 120px);

		margin: 0;
		padding: 0;

		color: #fff;

		background: #fff;

		transition: all 0.3s ease-in-out;

		@media (max-width: 1100px) {
			top: 73px;
		}
	}
`

export const MenuItems = styled.li`
	width: 100%;
	display: flex;
	// align-items: center;
	// justify-content: center;
	max-width: 274px;

	list-style: none;
	gap: 10px;

	margin-bottom: 32px;

	font-weight: 500;
	font-size: 16px;
	line-height: 20px;

	// @media (max-width: 620px) {
	// 	align-items: flex-start;
	// 	justify-content: flex-start;
	// 	max-width: 274px;
	// }
`

export const ProfileMobile = styled.li`
	list-style: none;
	display: flex;

	flex-direction: column;

	align-items: center;
	justify-content: center;

	background-color: #f5f5f5;

	width: 100%;
	min-height: 90px;

	margin-bottom: 16px;
`

export const ProfileMobileLogged = styled.li`
	list-style: none;
	display: flex;

	flex-direction: column;

	align-items: center;
	justify-content: center;

	background-color: #f5f5f5;

	width: 100%;
	min-height: 90px;

	padding-top: 19px;
	padding-bottom: 16px;

	margin-bottom: 16px;

	gap: 32px;
`

export const MenuItemsLogged = styled.div`
	width: 100%;
	display: flex;
	// align-items: center;
	// justify-content: center;
	align-items: flex-start;
	justify-content: flex-start;

	max-width: 274px;

	list-style: none;
	gap: 10px;

	font-weight: 500;
	font-size: 16px;
	line-height: 20px;

	// @media (max-width: 620px) {
	// 	align-items: flex-start;
	// 	justify-content: flex-start;
	// 	max-width: 274px;
	// }
`

export const MobileBox = styled.div`
	display: flex;
	width: 274px;

	@media (max-width: 620px) {
		max-width: 375px;
	}
`
export const MobileBoxLink = styled(DefaultLink)`
	display: flex;
`

export const TextLogout = styled.p`
	font-size: 16px;
	line-height: 24px;
	display: block;
	cursor: pointer;
	color: #000000;
`

export const AvatarImg = styled.img`
	width: 49px;
	height: 49px;
	object-fit: cover;
	border-radius: 100%;
`
