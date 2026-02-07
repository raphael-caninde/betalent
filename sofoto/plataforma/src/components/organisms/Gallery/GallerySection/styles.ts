'use client'

import {
	Typography,
	Container,
	Icon,
	Input,
	Select,
	Button,
} from '@/components/atoms'
import { theme } from '@/styles/theme'
import Link from 'next/link'
import styled, { createGlobalStyle } from 'styled-components'
import { default as NextImage } from 'next/image'
import DateInput from '@/components/atoms/DateInput'

export const StyledSection = styled.section`
	padding-bottom: 100px;

	min-height: calc(100vh - 365px);

	background: ${theme.colors.background};
`

export const ContainerInputs = styled(Container)`
	display: flex;
	flex-direction: row;
	gap: 10px;
	justify-content: space-between;

	@media (max-width: 1100px) {
		display: none;
	}
`

export const ContainerClearInput = styled(Container)`
	display: flex;
	flex-direction: row;
	gap: 10px;
	justify-content: flex-end;
	margin-top: 16px;

	@media (max-width: 1100px) {
		display: none;
	}
`

export const ButtonClear = styled.button`
	border: none;
	background: transparent;
	font-style: normal;
	font-weight: 400;
	font-size: 16px;
	line-height: 21px;

	text-decoration-line: underline;
	cursor: pointer;

	color: ${theme.colors.tertiary};
`

export const StyledContainer = styled(Container)<{ paddingTop?: number }>`
	padding-top: 48px;

	@media (max-width: 1100px) {
		padding-top: ${({ paddingTop }) => (paddingTop ? paddingTop : 110)}px;
	}
`

export const WrapperInput = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	width: 20%;
	@media (max-width: 1100px) {
		width: 100%;
	}
`
export const WrapperInputPicker = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	max-width: 351px;
	margin: 0 auto;
	@media (min-width: 1100px) {
		display: none;
	}
`

export const InputSearch = styled(Input)<{ isModal?: boolean }>`
	width: ${({ isModal }) => isModal && '155'}px;
	border-radius: ${({ isModal }) => isModal && '12'}px;
`

export const InputSearchContainer = styled.div`
	width: 155px;
	display: flex;
	align-items: end;
`

export const InputDate = styled(Input)`
	margin-top: 16px;
`

export const Label = styled.label<{ normal?: boolean }>`
	font-weight: ${({ normal }) => (normal ? 400 : 500)};
	font-size: 16px;
	line-height: 19px;

	color: #333333;
`

export const Title = styled(Typography.Title)`
	/* color: ${theme.colors.primary2}; */

	@media (max-width: 680px) {
		font-weight: 700;
		font-size: 40px;
		line-height: 39px;
	}
`

export const GalleryWrapper = styled.ul`
	list-style: none;
	display: flex;
	flex-wrap: wrap;
	gap: 10px;

	::after {
		content: '';
		flex-grow: 999;
	}
`
export const GalleryImage = styled(Link)`
	display: flex;
	flex: 1 1 auto;
	cursor: pointer;
	position: relative;
	list-style: none;

	&:hover .overlay {
		/* transform: scale(1); */
		position: absolute;
		width: 100%;
		height: 100%;
		background: radial-gradient(
			52.64% 52.64% at 50.12% 47.36%,
			rgba(217, 217, 217, 0) 0%,
			rgba(103, 103, 103, 0.526042) 43.57%,
			rgba(0, 0, 0, 0.4) 100%
		);

		top: 0;
		left: 0;

		transition: all 0.2s 0.1s ease-in-out;
		color: #fff;

		display: flex;
		align-items: center;
		justify-content: center;
	}

	@media (max-width: 960px) {
		display: flex;
		flex: 1 1 auto;
		height: auto;
		cursor: pointer;
		position: relative;
		list-style: none;

		.overlay {
			position: absolute;
			width: 100%;
			height: 100%;
			top: 0;
			left: 0;

			transition: all 0.2s 0.1s ease-in-out;
			color: #fff;

			display: flex;
			align-items: center;
			justify-content: center;
		}
	}
`

export const Image = styled.img`
	width: 100%;
	height: 100%;
	vertical-align: middle;
`

export const OverlayImage = styled.div`
	display: none;
`

export const DetailLink = styled(Link)`
	all: unset;
	position: absolute;
	bottom: 10px;
	right: 16px;
	width: 52px !important;
	height: 52px !important;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	border-radius: 100px;
	border: 1px solid;
	background: ${theme.colors.primary15};
	box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.25);
`
export const DetailIcon = styled(Icon)`
	width: 32px;
	height: 32px;
`

export const CartButton = styled.button`
	all: unset;
	position: absolute;
	bottom: 16px;
	right: 16px;
`

export const CartIcon = styled(Icon)``

export const StatusInfoBox = styled.div`
	display: flex;
	width: 100%;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	margin-bottom: 197px;
`
export const GalleryEmpty = styled(Icon)`
	margin-top: 141px;
	margin-bottom: 48px;
`

export const Text = styled(Typography.Body)`
	color: ${theme.colors.primary2};
	display: flex;

	text-align: center;

	font-weight: 500;
	font-size: 20px;
	line-height: 26px;

	span {
		font-weight: 700;
		font-size: 20px;
		line-height: 26px;

		margin-bottom: 16px;
	}
`
export const ButtonOpenFilter = styled.button`
	display: none;
	width: -webkit-fill-available;
	height: 52px;
	padding: 13px 16px;
	margin: 0px 24px;
	justify-content: space-between;
	align-items: center;
	align-self: stretch;

	border-radius: 12px;
	border: 1px solid ${theme.colors.secondary7};
	background: #fff;

	p {
		color: ${theme.colors.primary10};
		font-size: 14px;
		font-style: normal;
		font-weight: 400;
		line-height: 19.5px;
		letter-spacing: 0.7px;
	}

	svg {
		display: flex;
		width: 24px;
		height: 24px;
		padding: 5.25px 3px;
		justify-content: center;
		align-items: center;
	}

	@media (max-width: 1100px) {
		display: flex;
	}
`

export const H6 = styled.h6`
	color: ${theme.colors.primary15};
	text-align: center;
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: normal;

	margin: 4px 0px;
`

export const BreadCrumbContainer = styled.div`
	padding-top: 20px;
	padding-bottom: 30px;
	@media (min-width: 1100px) {
		display: none;
	}
`

export const Band = styled.div`
	height: 59px;
	background-color: ${theme.colors.tertiary2};
	margin-top: 33px;
	@media (min-width: 1100px) {
		display: none;
	}
`

export const CardContainer = styled.div`
	padding-top: 20px;
`

export const WrapperInputMobile = styled.div`
	display: flex;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 8px;
`
export const FiltersContent = styled.div``

export const FilterContainerModal = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 30px;
`
export const Brands = styled.div`
	display: grid;
	margin-top: 10px;
	grid-template-columns: repeat(5, 1fr);
	gap: 20px;
	@media (max-width: 477px) {
		grid-template-columns: repeat(4, 1fr);
		column-gap: 8px;
	}
`

interface CardIconContainerProps {
	isSelected?: boolean
}

export const CardIconContainer = styled.div<CardIconContainerProps>`
	width: 100%;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	background-color: ${({ isSelected }) =>
		isSelected ? theme.colors.blue : theme.colors.secondary};
	color: ${({ isSelected }) =>
		isSelected ? theme.colors.secondary : theme.colors.primary};
	box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.1);
	padding: 8px;
	cursor: pointer;
	width: 74px;
	height: 73px;
	padding: 16px 8px;
	gap: 1px;
	border-radius: 8px;
`

export const CardSelected = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 10px;
	padding-right: 10px;
	padding-left: 10px;
`

export const CardFragment = styled.div`
	display: flex;
	align-items: center;
	gap: 16px;
`

export const CardIcon = styled(NextImage)``
export const CloseIcon = styled(Icon)`
	width: 23px;
	height: 23px;
	cursor: pointer;
`
export const IconName = styled.span`
	font-size: 10px;
	text-align: center;
`
export const Line = styled.div`
	background-color: ${theme.colors.secondary7};
	height: 1px;
`

export const Selected = styled.div``
export const LineContainer = styled.div`
	padding-left: 20px;
	padding-right: 20px;
`
export const SearchButton = styled.button`
	position: fixed;
	width: 52px;
	height: 52px;
	background-color: white;
	bottom: 0;
	border-radius: 99px;
	right: 20px;
	bottom: 30px;
	display: flex;
	justify-content: center;
	align-items: center;
	border: none;
	cursor: pointer;
	@media (min-width: 1100px) {
		display: none;
	}
`
export const SearchIcon = styled(Icon)`
	width: 32px;
	height: 32px;
`
