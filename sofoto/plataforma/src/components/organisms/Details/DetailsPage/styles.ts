'use client'

import styled from 'styled-components'

import { Button, Container, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 109px;
	min-height: calc(100vh - 352px);

	@media (max-width: 680px) {
		padding-bottom: 48px;
	}
`

export const StyledContainer = styled(Container)`
	display: flex;
	gap: 48px;
	justify-content: space-between;
	padding: 35px 32px 4px;

	border-top-right-radius: 8px;
	border-top-left-radius: 8px;

	background: #ffffff;

	@media (max-width: 960px) {
		flex-direction: column;
		align-items: center;
		gap: 24px;
		padding: 0px;
		border-radius: 20px 20px 0px 0px;
		width: auto;
		margin: 0px 20px;
	}
`

export const StyledContainerId = styled(StyledContainer)`
	@media (max-width: 680px) {
		display: none;
	}
`

export const IdContainer = styled.div`
	display: flex;
	height: 30px;
	padding: 10px;
	justify-content: center;
	align-items: center;
	gap: 10px;
	flex-shrink: 0;

	border-radius: 100px;
	background: #ededed;

	p {
		color: #252525;
		text-align: center;
		font-feature-settings: 'clig' off, 'liga' off;
		font-size: 14px;
		font-style: normal;
		font-weight: 800;
		line-height: 100%;

		span {
			color: #252525;
			font-feature-settings: 'clig' off, 'liga' off;
			font-size: 14px;
			font-style: normal;
			font-weight: 400;
			line-height: 100%;
		}
	}

	@media (max-width: 680px) {
		display: none;
	}
`

export const ComboContainer = styled(Container)`
	display: flex;
	background: #ffffff;

	padding: 27px 32px 40px;

	justify-content: space-between;

	@media (max-width: 960px) {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	@media (max-width: 680px) {
		display: none;
	}
`
export const BuyContainer = styled(Container)`
	display: flex;
	flex-direction: column;
	margin-bottom: 30px;
	padding: 2px 32px 35px;
	gap: 21px;

	background: #ffffff;

	border-bottom-right-radius: 8px;
	border-bottom-left-radius: 8px;

	@media (max-width: 680px) {
		width: auto;
		margin: 0px 20px;
		padding: 24px 0px 24px 16px;
		border-bottom-right-radius: 20px;
		border-bottom-left-radius: 20px;
	}
`

export const BoxImage = styled.div`
	height: auto;
	max-width: 896px;
	position: relative;

	filter: drop-shadow(0px 1px 5px rgba(0, 0, 0, 0.24));
	border-radius: 16px;

	@media (max-width: 960px) {
		margin-right: 0px;

		border-radius: 20px;
	}
	@media (max-width: 680px) {
		margin-right: 0px;
	}
`

export const ImageStyled = styled.img`
	width: auto;
	height: auto;
	object-fit: cover;
	max-height: 500px;
	max-width: 100%;
	border-radius: 20px;

	@media (max-width: 960px) {
		border-radius: 20px 20px 0px 0px;
	}

	@media (max-width: 680px) {
		max-height: max-content;
	}
`

export const ButtonWrapper = styled.div`
	width: 100%;
	display: flex;
	justify-content: space-between;
	gap: 20px;
	padding: 0px 7px;

	position: absolute;
	left: 0;
	top: 50%;
`

export const PrevButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: rgba(255, 255, 255, 0.5);

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		color: #fdfdfd;
	}
`
export const NextButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: rgba(255, 255, 255, 0.5);

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		transform: rotate(180deg);
		color: #fdfdfd;
	}
`

export const CardCart = styled.div`
	display: block;
	border: 1px solid #c4c4c4;
	border-radius: 20px;
	padding: 32px;

	max-width: 304px;
	height: min-content;

	@media (max-width: 680px) {
		display: none;
	}
`

export const CardCombo = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	max-width: 312px;
	height: min-content;
	gap: 20px;

	margin-top: 60px;
	padding: 24px 31px;

	border: 1px solid #c4c4c4;
	border-radius: 14px;

	text-align: center;
`
export const WrapperText = styled.div`
	display: flex;
	justify-content: flex-end;
	align-items: baseline;

	margin-top: 16px;
	margin-bottom: 10px;
`
export const WrapperDiscount = styled.div`
	display: flex;
	justify-content: space-between;
`
export const WrapperTextMobile = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
	padding-right: 16px;
`

export const TextValue = styled(Typography.Body)`
	color: ${theme.colors.primary2};
	font-weight: 600;

	span {
		font-weight: 500;
		font-size: 12px;
		line-height: 34px;
		position: relative;
		top: -14px;
		margin-right: 6px;
	}

	@media (max-width: 680px) {
		span {
			font-size: 20px;
			font-style: normal;
			font-weight: 700;
			line-height: 26px;
		}
	}
`
export const TextDiscount = styled(Typography.Body)`
	color: ${theme.colors.primary11};

	position: relative;

	top: 10px;

	font-weight: 400;
	font-size: 14px;
	line-height: 21px;
	text-decoration: none;

	span {
		text-decoration: none;
		font-weight: 400;
		font-size: 10px;
		line-height: 34px;
		position: relative;
		top: -7px;
		margin-right: 4px;
		margin-left: 3px;

		&:last-child {
			text-decoration-line: line-through;
			top: 0px;
			font-weight: 400;
			font-size: 14px;
			line-height: 21px;
		}
	}
`
export const Text = styled(Typography.Body)`
	color: ${theme.colors.primary2};
	margin-bottom: 32px;
	margin-top: 16px;

	@media (max-width: 960px) {
		margin-bottom: 0px;
		margin-top: 0px;
	}
`
export const TextValueCombo = styled(Typography.Body)`
	color: ${theme.colors.primary2};

	font-size: 22px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	span {
		font-size: 24px;
		font-style: normal;
		font-weight: 700;
		line-height: 26px;
		color: ${theme.colors.green3};
	}

	@media (max-width: 960px) {
		font-size: 14px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;

		span {
			font-size: 20px;
			font-style: normal;
			font-weight: 700;
			line-height: 26px;
			color: ${theme.colors.green3};
		}
	}
`

export const ButtonCart = styled(Button)`
	border: 1px solid #262120;
	background: #ffffff;

	color: ${theme.colors.primary5};

	font-weight: 500;
	font-size: 20px;
	line-height: 19px;

	padding: 15.25px 18px;

	&:hover {
		background: #f1f1f1;
	}
`

export const ButtonCartMobile = styled(Button)`
	border: 1px solid #262120;
	background: #ffffff;

	color: ${theme.colors.primary5};

	font-weight: 500;
	font-size: 20px;
	line-height: 19px;
	padding: 9px 16px;
	max-width: 148px;

	&:hover {
		background: #f1f1f1;
	}
`

export const WrapperCombo = styled.div`
	display: flex;
	flex-direction: column;

	margin-right: 50px;

	@media (max-width: 960px) {
		margin-right: 0px;
	}
`
export const GalleryCombo = styled.div`
	display: flex;

	justify-content: flex-start;
	align-content: center;

	width: 100%;
	max-width: 896px;

	flex-wrap: wrap;

	gap: 7px;

	span {
		align-self: center;
		color: ${theme.colors.primary2};
	}
`

export const ImageComboContainer = styled.div`
	display: flex;
	justify-content: flex-start;
	align-content: center;
	gap: 7px;
`

export const ImageCombo = styled.img`
	width: auto;
	max-width: 100px;
	height: 100px;
	border-radius: 20px;
	min-width: 80px;
	object-fit: cover;
`

export const Subtitle = styled(Typography.Subtitle)`
	color: ${theme.colors.primary9};

	span {
		color: ${theme.colors.green2};
	}
`
export const TextCombo = styled(Typography.Body)`
	color: ${theme.colors.primary2};

	margin-top: 17px;
	margin-bottom: 25px;

	span {
		color: ${theme.colors.green3};
	}
`
export const TextPublication = styled(Typography.Body)`
	color: ${theme.colors.primary10};

	display: flex;
	justify-content: baseline;
	margin-top: 25px;
	gap: 6px;

	@media (max-width: 960px) {
		svg {
			display: none;
		}
	}
`

export const WrapperUnits = styled.div`
	display: flex;
	justify-content: flex-start;

	align-content: stretch;
	gap: 23px;

	flex-wrap: wrap;

	@media (max-width: 960px) {
		flex-wrap: nowrap;
		overflow-x: overlay;
		width: 100%;
	}
`

export const BoxUnit = styled.div`
	display: flex;
	gap: 14px;

	width: auto;
	justify-content: center;
	align-items: center;
	flex-direction: column;
`

export const ImageUnit = styled.img`
	width: auto;
	max-width: 173px;
	min-width: 128px;
	height: 149px;
	border-radius: 20px;
	object-fit: cover;

	@media (max-width: 680px) {
		max-width: 173px;
		height: 184px;
		object-fit: cover;
		object-position: 50% 0%;
	}
`
export const ButtonAddUnit = styled(Button)`
	border: 1px solid #262120;
	background: #ffffff;

	color: ${theme.colors.primary5};

	font-weight: 400;
	font-size: 12px;
	line-height: 21px;

	padding: 12.25px 16px;

	&:hover {
		background: #f1f1f1;
	}

	@media (max-width: 960px) {
		width: 173px;
	}

	@media (max-width: 680px) {
		height: 40px;
	}
`
export const Divider = styled.hr`
	border: none;
	border-top: 1px solid ${theme.colors.primary12};
	margin: 1px;

	margin-bottom: 38px;

	@media (max-width: 960px) {
		display: none;
	}
`

export const CardCartMobile = styled.div`
	display: none;
	@media (max-width: 680px) {
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid #c4c4c4;
		padding: 16px;
		width: 100%;
		background: #ffffff;
	}
`

export const CardComboMobile = styled.div`
	display: none;
	@media (max-width: 680px) {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin: 0px 20px;
		justify-content: space-between;
		border-bottom: 1px solid #c4c4c4;
		padding: 16px 0px 16px 16px;
		background: #ffffff;
	}
`

export const ImageComboUnit = styled.img`
	width: 74px;
	height: 72px;
	border-radius: 20px;
	object-fit: cover;
	object-position: 50% 0%;
`

export const ComboImageDivider = styled.div`
	width: 1px;
	height: 36px;
	background: ${theme.colors.primary11};
`

export const CardPriceMobile = styled.div`
	display: none;
	@media (max-width: 680px) {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
`
export const ContainerImageComboMobile = styled.div`
	display: flex;
	align-items: center;
	gap: 8px;

	overflow-x: overlay;
`

export const WrapperDiscountMobile = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	width: 100%;
`
export const TextBuyContainer = styled(Typography.Body)`
	color: ${theme.colors.primary2};

	margin-top: 17px;
	margin-bottom: 25px;

	span {
		color: ${theme.colors.green3};
	}

	@media (max-width: 680px) {
		display: none;
	}
`
