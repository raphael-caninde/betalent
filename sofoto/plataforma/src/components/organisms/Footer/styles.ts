'use client'

import Image from 'next/image'

import { Container } from '@/components/atoms'
import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const FooterStyled = styled.footer`
	width: 100%;
	margin-top: -10px;
`

export const LogoStyled = styled(Image)`
	width: 129px;
	height: 86px;

	@media (max-width: 960px) {
		width: 95px;
		height: 71px;
	}
`

export const RightsBox = styled.div`
	display: flex;
	width: 100%;
	min-height: 55px;
	background-color: ${theme.colors.primary3};
`

export const RightsContainer = styled(Container)`
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	font-size: 14px;
	color: ${theme.colors.secondary};
`
export const SocialBox = styled.div`
	display: flex;
	width: 100%;
	min-height: 120px;
	background-color: ${theme.colors.secondary};

	@media (max-width: 960px) {
		padding-top: 17px;
		min-height: 293px;
	}
`

export const SocialContainer = styled(Container)`
	display: flex;
	align-items: center;
	justify-content: space-between;

	@media (max-width: 960px) {
		flex-direction: column;
	}
`
export const IconWrapper = styled.div`
	display: flex;
	gap: 32px;

	align-items: center;

	color: ${theme.colors.primary15};

	@media (max-width: 960px) {
		margin-bottom: 26px;
		align-items: center;
	}
`

export const NavWrapper = styled.ul`
	display: flex;

	gap: 86px;
	align-items: center;
	list-style-type: none;

	a {
		font-size: 16px;
		line-height: 19px;
		text-decoration: none;
		color: ${theme.colors.primary15};

		&:hover {
			text-decoration: underline;
			transition: all 300ms;
		}
	}

	@media (max-width: 960px) {
		flex-direction: column;
		gap: 24px;
		margin-bottom: 29px;
	}
`
