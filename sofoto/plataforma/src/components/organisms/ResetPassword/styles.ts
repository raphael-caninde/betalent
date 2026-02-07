'use client'

import { Button, Container, Input, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'

export const StyledSection = styled.section`
	background: #fafafa;
`

export const StyledContainer = styled(Container)`
	display: flex;

	justify-content: center;
	align-items: center;

	min-height: calc(100vh - 265px);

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

	margin-top: 64px;
	margin-bottom: 144px;

	@media (max-width: 960px) {
		max-width: none;
		min-width: none;

		margin-top: 24px;
	}
`

export const FormWrapper = styled.form`
	width: 100%;
	max-width: 542px;

	margin-top: 102px;
	margin-bottom: 43px;

	@media (max-width: 960px) {
		margin-top: 24px;
		margin-bottom: 43px;

		max-width: 413px;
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
		width: 100%;

		text-align: left;
	}
`
export const PasswordWrapper = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 27px;

	width: 100%;

	@media (max-width: 960px) {
		gap: 0px;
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

	margin-top: 72px;

	@media (max-width: 1100px) {
		display: none;
	}
`
