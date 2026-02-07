'use client'

import Link from 'next/link'
import styled from 'styled-components'

import { Button, Container, Icon, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;
	min-height: calc(100vh - 265px);
	padding-bottom: 109px;
	padding-bottom: 65px;
`

export const StyledContainer = styled(Container)`
	display: flex;
	justify-content: space-between;

	flex-direction: row;

	@media (max-width: 960px) {
		flex-direction: column;
		gap: 25px;
	}
`

export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	flex-direction: column;

	border-radius: 8px;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}

	@media (max-width: 620px) {
		max-width: none;
	}
`
export const Wrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 32px;

	width: 100%;
	max-width: 748px;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}
`
export const HeaderInfos = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
	padding: 31px 32px 0px 32px;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}
`

export const WrapperReturn = styled.div`
	display: flex;
	justify-content: flex-start;
	padding-top: 40px;
	margin-bottom: 32px;

	@media (max-width: 960px) {
		padding-top: 24px;
	}
`

export const LinkReturn = styled(Link)`
	color: ${theme.colors.primary5};
	gap: 4px;
	font-weight: 700;
	font-size: 16px;
	line-height: 20px;
`
export const ArrowLeft = styled(Icon)`
	transform: rotate(90deg);
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	padding-top: 32px;
	margin-bottom: 40px;

	@media (max-width: 960px) {
		padding-top: 24px;
		margin-bottom: 24px;
		font-size: 20px;
		line-height: 26px;
	}
`

export const TitleItens = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	font-size: 20px;
	font-style: normal;
	font-weight: 700;
	line-height: 26px;

	@media (max-width: 960px) {
		font-size: 16px;
		line-height: 20px;
	}
`

export const ButtonEditItem = styled.button`
	color: ${theme.colors.primary10};
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: normal;
	border: none;
	background: none;
	cursor: pointer;

	&:hover {
		text-decoration: underline;
	}
`

export const Divider = styled.hr`
	border: none;
	border-top: 1px solid ${theme.colors.secondary6};
	margin: 1px;

	margin-bottom: 24px;
	margin-top: 24px;

	@media (max-width: 960px) {
		margin-bottom: 16px;
		margin-top: 16px;
	}
`
export const CardInfos = styled.div`
	display: flex;
	gap: 32px;

	padding: 0px 32px 31px 32px;

	@media (max-width: 960px) {
		flex-direction: column;
	}
`

export const CardItems = styled.div`
	display: flex;
	margin-bottom: 12px;
`
export const TextInfos = styled(Typography.Body)`
	color: ${theme.colors.primary13};
`

export const Shipping = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	height: 25px;
	margin-top: 24px;

	p {
		font-size: 14px;
		font-style: normal;
		font-weight: 500;
		line-height: 21px;

		color: #252525;
	}
`

export const PixRadioBox = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	border-radius: 20px;
	justify-content: space-between;

	margin-top: 32px;

	label {
		font-weight: 500;
		font-size: 20px;
		line-height: 26px;
		color: ${theme.colors.primary5};
	}

	@media (max-width: 960px) {
		width: 100%;
		max-width: none;
		height: 77px;

		margin-top: 24px;
		margin-bottom: 24px;
		padding: 27px 32px;
	}
`
export const PixRadioButton = styled.input`
	width: 32px;
	accent-color: ${theme.colors.primary15};

	height: 32px;

	width: 32px;
	height: 32px;
	border: 1px solid ${theme.colors.primary15};
	border-radius: 50%;
	outline: none;

	&:before {
		content: '';
		position: relative;
		top: 3.5px;
		left: 4.5px;
		content: '';
		display: block;
		width: 24px;
		height: 24.5px;
		border-radius: 50%;
		margin: 0px;
	}

	&:checked:before {
		background: ${theme.colors.primary15};
	}
`

export const TitleMethodPayment = styled(Typography.Body)`
	color: ${theme.colors.primary5};
	font-size: 20px;
	font-style: normal;
	font-weight: 700;
	line-height: 26px;
	margin-top: 44px;
	display: flex;

	@media (max-width: 960px) {
		margin-top: 24px;
	}
`

export const CheckboxContainer = styled.label`
	display: flex;
	align-items: center;
	margin-top: 24px;
	margin-bottom: 48px;
	margin-left: 31px;

	@media (max-width: 960px) {
		margin-top: 27px;
		margin-left: 0px;
		margin-bottom: 40px;
	}
`

export const WrapperDescription = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
	padding-left: 16px;
	gap: 16px;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}
	@media (max-width: 620px) {
		flex-direction: column;
		gap: 8px;
	}
`

export const TextDescription = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	font-weight: 500;
	font-size: 12px;
	line-height: 21px;

	margin-bottom: 0px;

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
		margin-bottom: 8px;
	}
`

export const TextDescriptionComboLengh = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	font-weight: 500;
	font-size: 12px;
	line-height: 21px;

	margin-bottom: 0px;

	@media (max-width: 620px) {
		font-size: 14px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;
	}
`

export const ImageUnit = styled.img`
	border-radius: 10px;
	object-fit: cover;
	object-position: 50% 0%;

	@media (max-width: 960px) {
		width: 94px;
		height: 91px;
	}
`

export const PriceText = styled(Typography.Body)`
	color: ${theme.colors.primary5};
	font-weight: 400;
	font-size: 16px;
	line-height: 100%;

	@media (max-width: 620px) {
		font-size: 14px;
		line-height: 21px;
	}
`
export const DiscountText = styled(Typography.Body)`
	color: ${theme.colors.primary14};
	font-weight: 500;
	font-size: 16px;
	line-height: 19px;
	margin-bottom: 0px;

	text-decoration: line-through;
	@media (max-width: 620px) {
		font-size: 14px;
		line-height: 21px;
	}
`

export const PaymentWrapper = styled.div`
	display: flex;

	width: 100%;
	max-width: 520px;

	margin-left: 53px;

	flex-direction: column;

	@media (max-width: 960px) {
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

	@media (max-width: 960px) {
		max-width: none;
		padding: 32px 32px 38px;
	}
	@media (max-width: 620px) {
		max-width: none;
		padding: 16px 16px;
	}
`

export const PaymentTitle = styled(Typography.Body)`
	color: ${theme.colors.primary5};

	font-weight: 700;

	display: flex;

	@media (max-width: 960px) {
		font-size: 16px;
		line-height: 20px;
	}
`
export const PriceBoxDescription = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 2px;
	text-align: end;
	color: ${theme.colors.primary5};

	font-weight: 400;
	font-size: 20px;
	line-height: 30px;

	span {
		font-weight: 500;
		font-size: 20px;
		line-height: 26px;
	}

	@media (max-width: 620px) {
		text-align: start;
	}
`
export const PriceBox = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 2px;
	text-align: end;
	color: ${theme.colors.primary5};

	font-weight: 400;
	font-size: 20px;
	line-height: 30px;

	span {
		font-weight: 500;
		font-size: 20px;
		line-height: 26px;
	}

	@media (max-width: 620px) {
		flex-direction: row;
		justify-content: space-between;

		font-weight: 500;
		font-size: 16px;
		line-height: 20px;
		span {
			font-size: 16px;
			line-height: 20px;
			font-weight: 700;
		}
	}
`

export const SecureBox = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 15px;
	margin-top: 40px;

	svg {
		width: 31px;
		min-width: 31px;
		height: 31px;
		min-height: 31px;
	}
	p {
		font-weight: 400;
		font-size: 16px;
		line-height: 21px;

		color: ${theme.colors.primary17};
	}

	@media (max-width: 620px) {
		flex-direction: column;

		svg {
			display: none;
		}
	}
`
export const ContainerImageSend = styled.div`
	display: flex;
	gap: 8px;
`

export const ImageSend = styled.img`
	width: 25px;
	height: 25px;
	border-radius: 8px;

	object-fit: cover;
`

export const ContainerInfoImageSend = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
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

export const InputWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 100%;
	max-width: 383px;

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

export const AddressBox = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 32px;

	margin-top: 0px;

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

	width: 100%;
	max-width: 302px;

	@media (max-width: 960px) {
		max-width: 100%;
	}
`
export const NumberInput = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 100%;
	max-width: 134px;

	@media (max-width: 960px) {
		max-width: 100%;
	}
	@media (max-width: 720px) {
		width: 100%;
	}
`

export const NeighborhoodInput = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 100%;
	max-width: 215px;

	@media (max-width: 960px) {
		max-width: 100%;
	}
`

export const ComplementInput = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	width: 100%;
	max-width: 215px;

	@media (max-width: 960px) {
		max-width: 100%;
	}
`

export const ErrorCepContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 20px;
	padding: 0px 32px 31px 32px;

	h2 {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: normal;
		color: ${theme.colors.tertiary};
	}
	h3 {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: normal;
		color: ${theme.colors.primary2};
	}

	a {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: normal;
		text-decoration-line: underline;
		color: ${theme.colors.blue2};
	}
`
