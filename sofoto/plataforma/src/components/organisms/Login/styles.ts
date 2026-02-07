'use client'

import { Button, Container, Input, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'
import { ButtonOutline } from '../Cart/CartPage/styles'

export const StyledSection = styled.section`
	background: #fafafa;
	min-height: calc(100vh - 265px);
`

export const StyledContainer = styled(Container)`
	display: flex;

	justify-content: space-between;

	@media (max-width: 1100px) {
		flex-direction: column;
		justify-content: space-between;
		align-items: center;
	}
`

export const LoginWrapper = styled.div`
	display: flex;
	flex-direction: column;

	align-items: center;

	width: 100%;
	max-width: 543px;

	margin-top: 40px;
	margin-bottom: 144px;

	@media (max-width: 960px) {
		max-width: none;
		min-width: none;

		margin-top: 24px;
		margin-bottom: 24px;
	}
`

export const FormWrapper = styled.form`
	width: 100%;
	max-width: 542px;

	margin-top: 38px;
	margin-bottom: 43px;

	@media (max-width: 960px) {
		margin-top: 24px;
		margin-bottom: 43px;
	}
`
export const WhatsAppButton = styled.button`
	display: flex;
justify-content: center;
align-items: center;
	padding: 13px;
	gap: 8px;
	letter-spacing: 0.01em;
	line-height: 26px;
	cursor: pointer;
	text-decoration: none;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	border: none;
	border-radius: 100px;

	  background-color: #25D366;
	color: ${theme.colors.secondary};
	font-size: 18px;

	transition: all 300ms;

	&:hover {
		filter: brightness(1.1);
	}

	&:disabled {
		background: ${theme.colors.secondary7};
		cursor: not-allowed;

		&:hover {
			background-color: ${theme.colors.secondary7};
		}
`

export const Label = styled.label`
	margin-bottom: 15px;
	font-weight: 500;
	font-size: 16px;
	line-height: 20px;

	width: 100%;

	color: ${theme.colors.primary2};
`

export const InputStyled = styled(Input)`
	margin-bottom: 1rem;
	margin-top: 15px;
`

export const InputStyledEmail = styled(Input)`
	margin-bottom: 24px;
	margin-top: 15px;
  text-transform: lowercase;
`

export const LoginButton = styled(Button)`
	margin-top: 32px;
	padding: 13px;
  margin-bottom: 1rem;
`

export const ButtonLight = styled(ButtonOutline)`
	/* margin-top: 32px; */
  border: none;
  font-size: 16px;
  text-decoration: underline;
  color: ${theme.colors.tertiary};
  font-weight: 400;

	transition: all 300ms;

	&:hover {
		background-color: #fafafa;
	}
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
	font-size: 32px;
	font-style: normal;
	font-weight: 700;
	line-height: 44px;
	text-align: center;
	color: ${theme.colors.primary6};

	@media (max-width: 480px) {
		font-size: 24px;
		line-height: 35px;
		width: 100%;
	}
`
export const PasswordWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 27px;

	width: 100%;

	@media (max-width: 960px) {
		gap: 24px;
		flex-direction: column;
	}
`
export const DividerVertical = styled.div`
	width: 1px;
	min-width: 1px;
	height: 628px;
	background-color: ${theme.colors.secondary8};
	margin: 1px;

	margin-right: 40px;
	margin-left: 40px;

	margin-top: 76px;

	@media (max-width: 1100px) {
		display: none;
	}
`

export const DividerWithText = styled.div`
  display: flex;
  align-items: center;
  margin: 20px 0;
  width: 100%;
  color: ${theme.colors.secondary8};
`

export const DividerLine = styled.div`
  flex: 1;
  height: 1px;
  background-color: ${theme.colors.secondary8};
  margin: 0 10px;
`
export const DividerHorizontal = styled.div`
	display: none;
	width: 100%;
	height: 1px;
	background-color: ${theme.colors.secondary8};

	margin-right: 24px;
	margin-left: 24px;

	@media (max-width: 1100px) {
		display: block;
	}
`
