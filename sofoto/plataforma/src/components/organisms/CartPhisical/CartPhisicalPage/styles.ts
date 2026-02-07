'use client'

import styled from 'styled-components'

import { Button, Container, Icon, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 109px;
	min-height: calc(100vh - 265px);
`

export const StyledContainer = styled(Container)`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	gap: 44px;

	@media (max-width: 1100px) {
		flex-direction: column;
		align-items: flex-start;
		gap: 0px;
	}
`

export const WrapperItems = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	flex-direction: column;

	padding: 35px 32px;

	border-radius: 20px;

	@media (max-width: 1100px) {
		max-width: none;
		padding: 35px 32px;
	}

	@media (max-width: 620px) {
		padding: 16px;
	}
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	padding-top: 40px;
	margin-bottom: 40px;

	@media (max-width: 620px) {
		font-size: 20px;
		line-height: 26px;
		padding-top: 24px;
		margin-bottom: 24px;
	}
`

export const TitleItens = styled(Typography.Body)`
	color: ${theme.colors.primary8};

	font-weight: 700;

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`

export const MobileButton = styled(Button)`
	display: none;

	@media (max-width: 680px) {
		display: block;
		margin-bottom: 24px;
	}
`

export const Divider = styled.hr`
	border: none;
	border-top: 1px solid ${theme.colors.secondary6};
	margin: 1px;

	margin-bottom: 24px;
	margin-top: 24px;

	@media (max-width: 620px) {
		margin-bottom: 16px;
		margin-top: 16px;
		display: none;
	}
`

export const DividerMobile = styled.hr`
	display: none;
	border: none;
	border-top: 1px solid ${theme.colors.secondary6};
	margin: 1px;

	margin-bottom: 16px;
	margin-top: 16px;

	@media (max-width: 620px) {
		display: block;
	}
`

export const CardItems = styled.div`
	display: flex;
`
export const ImageUnit = styled.img`
	border-radius: 20px;
	object-fit: cover;
	object-position: 50% 0%;
	@media (max-width: 620px) {
		width: 94px;
		height: 91px;
	}
`

export const WrapperDescription = styled.div`
	display: flex;
	flex-direction: column;
	margin-left: 16px;
	gap: 16px;

	@media (max-width: 620px) {
		gap: 8px;
	}
`
export const WrapperPrice = styled.div`
	display: flex;
	flex-direction: column;
	margin-left: auto;
	justify-content: space-between;

	@media (max-width: 620px) {
		display: none;
	}
`
export const WrapperPriceMobile = styled.div`
	display: none;
	@media (max-width: 620px) {
		margin-top: 16px;
		margin-bottom: 16px;
		display: flex;
		flex-direction: row;
		justify-content: space-between;
	}
`

export const TextDescription = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	font-size: 18px;
	font-style: normal;
	font-weight: 500;
	line-height: 24px;

	span {
		color: ${theme.colors.green3};
	}

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`
export const IdDescription = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	background: #ededed;
	border-radius: 100px;

	display: flex;
	gap: 6px;

	padding: 4px 10px;
	width: fit-content;

	font-weight: 400;
	font-size: 14px;
	line-height: 21px;

	span {
		font-weight: 700;
		font-size: 16px;
		line-height: 20px;
	}
`
export const ButtonDeleteItem = styled.button`
	color: ${theme.colors.primary11};
	font-weight: 400;
	font-size: 16px;
	line-height: 19px;
	border: none;
	background: none;
	cursor: pointer;

	&:hover {
		text-decoration: underline;
	}
`
export const PriceText = styled(Typography.Body)`
	color: ${theme.colors.primary5};
	font-weight: 600;
	font-size: 24px;
	line-height: 32px;

	@media (max-width: 620px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
	}
`

export const DisclaimerBox = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	border-radius: 20px;

	flex-direction: column;

	padding: 35px 32px 53px;

	margin-top: 48px;

	@media (max-width: 1100px) {
		margin-top: 24px;
		margin-bottom: 24px;
		max-width: none;
		padding: 35px 32px 53px;
	}
	@media (max-width: 620px) {
		padding: 16px;
	}
`
export const TitleDisclaimer = styled(Typography.Body)`
	color: #2c2c2c;

	font-weight: 700;

	display: flex;
	justify-content: baseline;

	gap: 6px;
`
export const AlertIcon = styled(Icon)``

export const DescriptionDisclaimer = styled.p`
	color: ${theme.colors.primary5} !important;
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
`

export const PaymentWrapper = styled.div`
	display: flex;

	width: 100%;
	max-width: 520px;

	flex-direction: column;
	align-self: flex-start;

	@media (max-width: 1260px) {
		max-width: 380px;
	}

	@media (max-width: 1100px) {
		max-width: none;
		margin-left: 0px;
	}
`

export const PaymentBox = styled.div`
	display: flex;
	background: #ffffff;

	width: 100%;

	border-radius: 20px;

	flex-direction: column;

	padding: 32px 32px 38px;

	margin-bottom: 0px;

	@media (max-width: 620px) {
		padding: 16px;
		margin-bottom: 0px;
	}
`

export const PaymentTitle = styled(Typography.Body)`
	color: ${theme.colors.primary5};

	font-weight: 700;

	display: flex;

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`
export const PriceBox = styled.div`
	display: flex;
	justify-content: space-between;
	color: ${theme.colors.primary8};

	font-weight: 400;
	font-size: 20px;
	line-height: 30px;

	span {
		color: ${theme.colors.primary13};
		font-weight: 600;
		font-size: 24px;
		line-height: 32px;
	}

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;

		span {
			color: ${theme.colors.primary13};
			font-weight: 700;
			font-size: 16px;
			line-height: 20px;
		}
	}
`

export const WrapperEmpyt = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;
	justify-content: center;
	align-items: center;
	text-align: center;

	padding: 54px 32px 111px;

	border-radius: 20px;

	@media (max-width: 1100px) {
		max-width: none;
		padding: 54px 32px;
	}

	@media (max-width: 620px) {
		padding: 54px 20px 22px;
	}

	div {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		width: 100%;
		max-width: 600px;
		margin-top: 46px;
	}

	p {
		font-weight: 700;
		font-size: 20px;
		line-height: 26px;
		color: #272727;
		padding-bottom: 16px;
	}
	span {
		font-weight: 500;
		font-size: 20px;
		line-height: 26px;
		color: #272727;
	}
`

export const ButtonOutline = styled.button`
	border: 1px solid #262120;
	border-radius: 42px;
	background: transparent;
	height: 52px;

	padding: 12.25px 16px;
	margin-top: 32px;

	color: ${theme.colors.primary5};
	text-align: center;
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;

	cursor: pointer;

	&:hover {
		background: #f1f1f1;
	}
`
export const ContainerImageSend = styled.div`
	display: flex;
	gap: 8px;
`

export const ImageSend = styled.img`
	width: 64px;
	height: 64px;
	border-radius: 8px;

	object-fit: cover;
`

export const ContainerInfoImageSend = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
`

export const ButtonMaignifier = styled.button`
	position: absolute;
	right: -11.5px;
	top: -11.5px;
	padding: 7px;

	cursor: pointer;
	border: none;
	width: 25px;
	height: 25px;
	gap: 8px;
	flex-shrink: 0;
	border-radius: 100px;
	background: ${theme.colors.secondary5};
`

export const TextImageSend = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	color: ${theme.colors.primary2};
`

export const InfoImageSend = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	color: ${theme.colors.primary};
`

export const CheckboxContainer = styled.label`
	display: flex;
	align-items: flex-start;
	margin-top: 23px;
	margin-bottom: 32px;
	margin-left: 17px;
	margin-right: 18px;

	label {
		align-items: flex-start;
	}

	@media (max-width: 960px) {
		margin-top: 23px;
		margin-bottom: 32px;
		margin-left: 0px;
		margin-right: 18px;
	}
`
