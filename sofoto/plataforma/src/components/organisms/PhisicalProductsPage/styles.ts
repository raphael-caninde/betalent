'use client'

import { Container, Icon } from '@/components/atoms'
import { theme } from '@/styles/theme'
import styled, { css } from 'styled-components'

export const LinkReturn = styled.button`
	display: flex;
	align-items: center;
	gap: 4px;

	padding-top: 38px;
	margin-bottom: 36px;

	font-weight: 700;
	font-size: 16px;
	line-height: 20px;
	border: none;
	background: transparent;
	color: ${theme.colors.primary5};

	cursor: pointer;
`
export const ArrowLeft = styled(Icon)`
	transform: rotate(90deg);
`
export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 109px;
	min-height: calc(100vh - 352px);

	@media (max-width: 680px) {
		padding-bottom: 48px;
	}
`

export const StyledContainer = styled(Container)`
	max-width: 1313px;

	border-radius: 8px;

	padding: 23.5px 20px 32px 33px;

	background: ${theme.colors.secondary};

	@media (max-width: 960px) {
		padding: 0px;
	}
`

export const StyledSectionImage = styled.section`
	display: grid;
	grid-template-columns: minmax(auto, 670px) 1fr;
	gap: 40px;

	@media (max-width: 960px) {
		grid-template-columns: 1fr;
		gap: 0px;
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

export const ButtonMagnifier = styled.button`
	display: flex;
	width: 48px;
	height: 48px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;

	position: absolute;
	right: 17px;
	top: 15.9px;

	border-radius: 100px;
	background: ${theme.colors.secondary5};
	border: none;

	cursor: pointer;
`

export const ImageStyled = styled.img`
	width: 100%;
	height: auto;
	object-fit: cover;
	max-height: 440px;
	max-width: 100%;
	border-radius: 8px;
	box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.24);

	@media (max-width: 960px) {
		border-radius: 20px 20px 0px 0px;
	}

	@media (max-width: 680px) {
		max-height: max-content;
	}
`

export const ButtonWrapper = styled.div`
	width: 105%;
	display: flex;
	justify-content: space-between;
	gap: 20px;

	position: absolute;
	left: -18px;
	top: 50%;

	@media (max-width: 960px) {
		width: 100%;
		left: 0px;
	}
`

export const PrevButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		color: ${theme.colors.gray2};
	}
`
export const NextButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		transform: rotate(180deg);
		color: ${theme.colors.gray2};
	}
`
export const ImageList = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 20px;
	margin-top: 20px;

	img {
		width: 118px;
		height: 112px;
		object-fit: cover;
		border-radius: 8px;

		cursor: pointer;
	}

	@media (max-width: 680px) {
		display: none;
	}
`

export const TextImageDesc = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
	text-align: center;

	margin-top: 15.9px;
	margin-bottom: 15.9px;

	color: ${theme.colors.primary};

	@media (max-width: 680px) {
		display: none;
	}
`

export const TextListImage = styled.h6`
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 24.5px;
	text-align: center;

	margin-top: 17.59px;
	margin-bottom: 32px;

	color: ${theme.colors.primary2};

	@media (max-width: 680px) {
		text-align: center;
		font-size: 12px;
		font-style: normal;
		font-weight: 400;
		line-height: 15px;

		margin: 11px auto 8px;
		max-width: 267px;
	}
`

export const ContainerInfo = styled.div`
	padding: 0px;
	margin-bottom: 0px;

	@media (max-width: 960px) {
		padding: 0px 16px;
		margin-bottom: 20px;
	}
`

export const TitleInfo = styled.h4`
	font-size: 24px;
	font-style: normal;
	font-weight: 600;
	line-height: 32px;
	color: ${theme.colors.primary};

	margin-bottom: 25.84px;

	@media (max-width: 680px) {
		font-size: 18px;
		font-weight: 500;
		line-height: 24px;
	}
`
export const ValueInfo = styled.h5`
	font-size: 24px;
	font-style: normal;
	font-weight: 400;
	line-height: 32px;
	color: ${theme.colors.green3};

	margin-bottom: 47.43px;

	span {
		text-align: right;
		font-size: 32px;
		font-style: normal;
		font-weight: 700;
		line-height: 44px;
	}

	@media (max-width: 960px) {
		margin-bottom: 20px;

		font-weight: 600;

		span {
			font-size: 24px;
			font-style: normal;
			font-weight: 600;
			line-height: 32px;
		}
	}
`
export const ValueInfoFrame = styled.h5`
	font-size: 24px;
	font-style: normal;
	font-weight: 400;
	line-height: 32px;
	color: ${theme.colors.green3};

	margin-bottom: 16px;

	span {
		text-align: right;
		font-size: 32px;
		font-style: normal;
		font-weight: 700;
		line-height: 44px;
	}
`

export const DescInfo = styled.h6`
	font-size: 18px;
	font-style: normal;
	font-weight: 500;
	line-height: 24px;
	color: ${theme.colors.primary};
`

export const ContainerPackageList = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 21px;

	margin-top: 12px;
	margin-bottom: 47.7px;
`

export const PackageList = styled.div`
	display: flex;
	width: 100%;
	max-width: 252px;
	align-items: center;
	align-content: center;
	gap: 8px;
	flex-shrink: 0;
	flex-wrap: wrap;

	@media (max-width: 960px) {
		max-width: 100%;
	}
`

interface ImageClientProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	selected?: boolean
	isUndefined?: boolean
}

export const ImageClient = styled.img<ImageClientProps>`
	width: 55.871px;
	height: 56.393px;
	flex-shrink: 0;

	border-radius: 8px;
	object-fit: cover;
	cursor: pointer;

	${(props) =>
		props.selected &&
		css`
			outline: 4px solid rgba(33, 150, 83, 0.5);
		`}

	${(props) =>
		props.isUndefined &&
		css`
			opacity: 0.7;
		`}
`

export const ContainerMagnifier = styled.div`
	width: 100%;
	max-width: 188px;
	display: flex;
	gap: 4px;

	p {
		font-size: 12px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;

		color: ${theme.colors.primary2};
	}

	button {
		cursor: pointer;
		border: none;
		display: inline-flex;
		width: 25px;
		height: 25px;
		justify-content: center;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
		border-radius: 100px;
		background: ${theme.colors.secondary5};
	}
`

export const ButtonSendImage = styled.button`
	display: flex;
	width: 100%;
	max-width: 220px;
	height: 51.676px;
	padding: 14px 32px;
	justify-content: center;
	align-items: center;
	gap: 16px;
	flex-shrink: 0;
	cursor: pointer;

	background: transparent;
	border-radius: 8px;
	border: 1px solid ${theme.colors.neutral80};

	color: ${theme.colors.neutral80};

	text-align: center;

	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;

	&:disabled {
		background: ${theme.colors.secondary7};
		cursor: not-allowed;

		&:hover {
			background-color: ${theme.colors.secondary7};
		}
	}

	&:hover {
		background-color: ${theme.colors.secondary7};
	}

	@media (max-width: 960px) {
		max-width: 100%;
	}
`
export const Divider = styled.div`
	margin: 0px;
	height: 2px;
	flex-shrink: 0;

	border-radius: 8px;
	background: ${theme.colors.neutral40};

	@media (max-width: 960px) {
		margin: 0px 16px;
	}
`

export const TextDesc = styled.h5`
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 26px;

	margin-top: 16px;
	margin-bottom: 14px;

	color: ${theme.colors.primary2};

	@media (max-width: 960px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
		padding: 0px 16px;
	}
`
export const ListDesc = styled.ul`
	list-style-type: none;
	margin-top: 16px;

	li {
		display: flex;
		gap: 8px;

		&:nth-child(odd) {
			h5 {
				background-color: #f4f4f5;
			}

			p {
				background-color: #f4f4f5;
			}
		}

		h5,
		p {
			display: flex;
			align-items: center;
			padding: 16px;
			height: 93.614px;
		}

		h5 {
			width: 100%;
			max-width: 283.27px;
			font-size: 16px;
			font-style: normal;
			font-weight: 700;
			line-height: 24.5px;
			text-transform: uppercase;

			border-radius: 8px;
			color: ${theme.colors.primary2};
		}

		p {
			width: 100%;
			font-size: 16px;
			font-style: normal;
			font-weight: 500;
			line-height: 20px;

			border-radius: 8px;
			color: ${theme.colors.primary2};
		}
	}

	@media (max-width: 960px) {
		display: none;
	}
`

export const ListDescMobile = styled.ul`
	display: none;

	list-style-type: none;
	margin-top: 16px;
	padding: 0px 17.5px 15.5px;

	li {
		display: flex;
		gap: 8px;

		&:nth-child(odd) {
			h5 {
				background-color: #f4f4f5;
			}

			p {
				background-color: #f4f4f5;
			}
		}

		h5 {
			padding: 16px 8px;

			width: 100%;

			font-size: 16px;
			font-style: normal;
			font-weight: 500;
			line-height: 20px;

			border-radius: 8px;
			color: ${theme.colors.primary2};

			strong {
				font-weight: 700;
				line-height: 24.5px;
				text-transform: uppercase;
			}
		}
	}

	@media (max-width: 960px) {
		display: block;
	}
`

export const ContainerFrameSizeItem = styled.div`
	display: flex;
	width: 100%;
	max-width: 258px;
	align-items: center;
	align-content: center;
	gap: 8px;
	flex-shrink: 0;
	flex-wrap: wrap;

	margin-top: 14px;
	margin-bottom: 20px;
`

interface FrameSizeProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	selected?: boolean
	isUndefined?: boolean
}

export const FrameSizeItem = styled.button<FrameSizeProps>`
	padding: 8px;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 57.96px;
	height: 56.393px;

	border-radius: 8px;
	background: ${theme.colors.neutral30};

	color: #000;
	text-align: center;
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 12.5px;
	border: none;

	cursor: pointer;

	${(props) =>
		props.selected &&
		css`
			outline: 4px solid rgba(33, 150, 83, 0.5);
		`}

	${(props) =>
		props.isUndefined &&
		css`
			opacity: 0.7;
		`}
`
