'use client'

import { Button, DefaultLink, Input, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'
import Image from 'next/image'
import styled from 'styled-components'

import bgImage from '../../../../public/images/Login/login-image.png'

export const StyledSection = styled.section`
	min-height: 100vh;
	display: flex;

	position: relative;

	/* @media (max-width: 960px) {
		min-height: 100%;
	} */
`

export const CustomLink = styled(DefaultLink)`
	position: absolute;
	top: 12px;
	left: 25px;
`

export const PhotoWrapper = styled.div`
	background-image: url(${bgImage.src});
	background-size: cover;
	background-position: center;
	width: 100%;
	max-width: 40%;
	min-width: 40%;
	display: flex;
	justify-content: center;
	align-items: end;

	padding: 50px 12px;

	div {
		font-weight: 300;
		font-size: 32px;
		line-height: 37px;
		text-align: center;
		color: ${theme.colors.secondary4};
		margin-top: auto;
		margin-bottom: 0;
		max-width: 374px;

		span {
			font-weight: 700;
		}
	}

	@media (max-width: 960px) {
		display: none;
	}
`

export const LoginWrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	align-items: center;

	width: 100%;
	max-width: 60%;
	min-width: 60%;

	padding: 54px 24px;

	@media (max-width: 960px) {
		max-width: none;
		min-width: none;
	}
`

export const ImageLogo = styled(Image)`
	@media (max-width: 680px) {
		width: 70px;
		height: 45px;
	}
`

export const FormWrapper = styled.form`
	width: 100%;
	max-width: 542px;
`

export const Label = styled.label`
	margin-bottom: 15px;
	font-weight: 500;
	font-size: 16px;
	line-height: 20px;

	color: ${theme.colors.primary2};
`

export const PasswordWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 23px;
`

export const InputStyled = styled(Input)`
	margin-bottom: 24px;
	margin-top: 15px;
`

export const LoginButton = styled(Button)`
	margin-top: 32px;
	padding: 13px;
`

export const SocialLinks = styled.div`
	display: flex;
`

export const FooterLinks = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;

	div {
		display: flex;
		font-weight: 400;
		font-size: 16px;
		line-height: 21px;
		margin-bottom: 20px;
		gap: 6px;

		@media (max-width: 268px) {
			flex-direction: column;
			justify-content: center;
			align-items: center;
		}
	}
`

export const Title = styled(Typography.Title)`
	font-size: 40px;
	font-weight: 700;
	line-height: 39px;
	text-align: center;
	color: ${theme.colors.primary6};

	@media (max-width: 480px) {
		font-size: 24px;
		line-height: 35px;
	}
`
