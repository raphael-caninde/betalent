'use client'

import styled from 'styled-components'

import { Button, Container, Icon, Input, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 142px;

	min-height: calc(100vh - 265px);

	@media (max-width: 960px) {
		padding-bottom: 72px;
	}
`
export const StyledContainer = styled(Container)`
	display: flex;
	flex-direction: column;
`

export const WrapperPerfil = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;
	padding: 42px 32px 32px 32px;
	border-radius: 20px;
	margin-bottom: 40px;

	@media (max-width: 680px) {
		padding: 16px;
		margin-bottom: 0px;
	}
`
export const FormProfile = styled.form`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: row;

	border-radius: 20px;

	@media (max-width: 1100px) {
		padding: 16px;
		/* flex-direction: column; */
		flex-direction: column-reverse;
	}
	@media (max-width: 680px) {
		padding: 0px;
	}
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	padding-top: 32px;
	margin-bottom: 32px;

	@media (max-width: 680px) {
		font-size: 20px;
		line-height: 26px;
	}
`

export const HeaderButtons = styled.div`
	display: flex;
	width: 100%;
`

interface ButtonPerfilProps {
	active?: boolean
}

export const ButtonPerfil = styled.button<ButtonPerfilProps>`
	all: unset;
	font-weight: 700;
	font-size: 20px;
	line-height: 26px;
	width: 100%;
	max-width: 176px;
	padding-bottom: 17px;

	color: ${(props) => (props.active ? '#1b1817' : '#86898b')};

	border-bottom: ${(props) =>
		props.active ? '4px solid #1b1817' : '4px solid #c4c4c4'};

	padding-right: 0px;
	cursor: pointer;

	@media (max-width: 480px) {
		max-width: none;
		padding-right: 20px;

		font-size: 16px;
		line-height: 20px;
	}
`
export const ButtonAddress = styled.button<ButtonPerfilProps>`
	all: unset;
	font-weight: 700;
	font-size: 20px;
	line-height: 26px;
	width: 100%;
	max-width: 176px;
	padding-bottom: 17px;
	cursor: pointer;
	color: ${(props) => (props.active ? '#1b1817' : '#86898b')};

	border-bottom: ${(props) =>
		props.active ? '4px solid #1b1817' : '4px solid #c4c4c4'};

	@media (max-width: 480px) {
		max-width: none;

		font-size: 16px;
		line-height: 20px;
	}
`

export const StatusInfoBox = styled.div`
	display: flex;
	width: 100%;

	flex-wrap: wrap;
	column-gap: 36px;

	@media (max-width: 680px) {
		justify-content: center;
	}
`

export const InputWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 100%;
	max-width: 383px;

	margin-bottom: 32px;

	@media (max-width: 1100px) {
		max-width: 100%;
	}
`

export const Label = styled.p`
	color: ${theme.colors.primary2};
	font-weight: 500;
	font-size: 16px;
	line-height: 19px;
`

export const ButtonDetails = styled(Button)`
	padding: 13px 18px;

	max-width: 277px;
	width: 100%;
`
export const ButtonWrapper = styled.div`
	display: flex;
	width: 100%;

	min-width: 400px;
	margin-top: 32px;

	@media (max-width: 1100px) {
		align-items: center;
		justify-content: center;
		margin-top: 8px;
		min-width: 0px;
	}
`

export const Divider = styled.hr`
	margin-top: 16px;
	margin-bottom: 16px;

	border: none;
	border-top: 1px solid ${theme.colors.secondary7};
	margin-top: -1px;

	margin-bottom: 43px;

	min-height: 1px;
	height: 1px;

	width: 100%;

	@media (max-width: 1100px) {
		margin-bottom: 0px;
	}
	@media (max-width: 490px) {
		display: none;
	}
`
export const DividerMobile = styled.hr`
	display: none;
	@media (max-width: 1100px) {
		display: block;

		margin-bottom: 46px;

		border: none;
		border-top: 1px solid ${theme.colors.secondary7};
		margin-top: -1px;

		min-height: 1px;
		height: 1px;

		width: 100%;
	}
`

export const DividerVertical = styled.div`
	width: 1px;
	min-width: 1px;
	height: 323px;
	background-color: ${theme.colors.secondary6};
	margin: 1px;

	margin-right: 40px;
	margin-left: 40px;

	@media (max-width: 1100px) {
		display: none;
	}
`

export const PerfilBox = styled.div`
	display: flex;
	align-items: center;

	// @media (max-width: 1100px) {
	// 	flex-direction: column-reverse;
	// }
`
export const ImageAddBox = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	/* margin-left: auto; */
	/* justify-content: center; */

	width: 100%;
	max-width: 295px;

	p {
		margin-bottom: 8px;
		font-weight: 400;
		font-size: 14px;
		line-height: 21px;
		color: #909496;
	}

	@media (max-width: 1100px) {
		max-width: none;
		margin-bottom: 41px;
		margin-top: 40px;
	}
`
export const ImageProfile = styled.img`
	width: 100px;
	height: 100px;
	object-fit: cover;
	border-radius: 100%;
	margin-bottom: 26px;
`

export const Avatar = styled(Icon)`
	margin-top: 14px;
	margin-bottom: 16px;
`
export const IconImageAdd = styled(Icon)`
	position: absolute;
	right: 18px;
`

export const StatusAddressBox = styled.div`
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;

	margin-top: 0px;
	margin-bottom: 26px;

	@media (max-width: 1100px) {
		margin-top: 40px;
	}
	@media (max-width: 680px) {
		margin-top: 40px;
		justify-content: center;
		display: flex;
		justify-content: space-between;
		width: 100%;
		flex-direction: column;
		flex-wrap: wrap;
		column-gap: 36px;

		margin-bottom: 26px;
	}
`

export const InputAddressWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 31%;

	margin-bottom: 32px;

	@media (max-width: 960px) {
		width: 100%;
	}
`
export const NumberInput = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 21%;

	margin-bottom: 32px;

	@media (max-width: 960px) {
		width: 26%;
	}
	@media (max-width: 720px) {
		width: 100%;
	}
`
export const ComplementInput = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 41%;

	margin-bottom: 32px;

	@media (max-width: 960px) {
		width: 71%;
	}
	@media (max-width: 720px) {
		width: 100%;
	}
`
export const WrapperCheckbox = styled.div`
	display: flex;
	width: 65%;
	flex-direction: column;

	justify-content: center;

	@media (max-width: 960px) {
		margin-bottom: 32px;
		width: 100%;
	}
`

export const StyledInputImage = styled.input`
	display: none;
`

export const ButtonAddImage = styled.label`
	padding: 13px 18px;

	position: relative;
	text-align: center;

	max-width: 295px;
	width: 100%;
	border: 1px solid #262120;
	background: #ffffff;

	color: ${theme.colors.primary5};

	font-weight: 500;
	font-size: 20px;
	line-height: 19px;

	padding: 15.25px 40px 15.25px 18px;

	margin-bottom: 16px;

	border-radius: 100px;

	&:hover {
		background: #f1f1f1;
	}

	@media (max-width: 680px) {
		width: 100%;
	}
`
export const InputForm = styled(Input)``
