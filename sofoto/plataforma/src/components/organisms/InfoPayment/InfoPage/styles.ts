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
	}
`

export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	flex-direction: column;

	padding: 35px 32px;

	border-radius: 20px;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
		padding: 35px 32px;
	}

	@media (max-width: 620px) {
		max-width: none;
		padding: 16px 16px;
	}
`
export const Wrapper = styled.div`
	display: flex;

	width: 100%;
	max-width: 748px;

	flex-direction: column;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}
`
export const HeaderInfos = styled.div`
	display: flex;
	width: 100%;
	justify-content: space-between;

	@media (max-width: 960px) {
		width: 100%;
		max-width: 100%;
	}
`

export const WrapperReturn = styled.div`
	display: flex;
	justify-content: flex-start;
	padding-top: 40px;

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
	font-weight: 700;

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
	gap: 12px;
	flex-direction: column;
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

export const CardItems = styled.div`
	display: flex;
	margin-bottom: 12px;
`
export const TextInfos = styled(Typography.Body)`
	color: ${theme.colors.primary13};
`

export const PixRadioBox = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	max-width: 748px;

	border-radius: 20px;
	padding: 32px 31px;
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
	border-radius: 20px;
	object-fit: cover;
	object-position: 50% 0%;

	@media (max-width: 960px) {
		width: 94px;
		height: 91px;
	}
`

export const DiscountText = styled(Typography.Body)`

	display: flex;
	justify-content: right;
	align-items: center;
	color: ${theme.colors.green3};
	font-weight: 600;
	font-size: 16px;
	line-height: 32px;
	text-align: right;

	@media (max-width: 620px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;

	}
`

export const DiscountTextTotal = styled(Typography.Body)`
	display: flex;
	align-items: center;
	color: ${theme.colors.green3};
	font-weight: 600;
	font-size: 16px;
	line-height: 32px;
	text-align: left;

	@media (max-width: 620px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
	}
`

export const PriceText = styled(Typography.Body)`
	color: ${theme.colors.primary5};
	font-weight: 600;
	font-size: 16px;
	line-height: 32px;
	text-align: right;
	

	@media (max-width: 620px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
	}
`
export const PriceTextNull = styled(Typography.Body)`
	color: ${theme.colors.primary5};
	font-weight: 600;
	font-size: 16px;
	line-height: 32px;
	text-align: right;
	text-decoration: line-through;

	@media (max-width: 620px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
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
export const PaymentDiscontBox = styled.div`
	width: 100%;
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: end;
	color: ${theme.colors.green3};
	font-weight: 800;
	font-size: 20px;
	line-height: 30px;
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
		text-align: right;
	}
`
export const PriceBox = styled.div`
	width: 100%;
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
