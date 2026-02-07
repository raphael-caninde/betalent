'use client'

import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const ContainerCard = styled.div`
	position: relative;
	width: 100%;
	max-width: 284px;
	border-radius: 8px;
	padding-bottom: 16px;

	background: ${theme.colors.secondary};
	box-shadow: 0px 4px 15px 0px rgba(0, 0, 0, 0.05);
`

export const ImagePartner = styled.img`
	width: 234px;
	height: 116px;

	margin: auto 24px;
	margin-top: 16px;
`
export const LabelCardContainer = styled.div`
	width: 115.295px;
	height: 84.313px;
	position: relative;
	left: -19px;

	span {
		position: absolute;
		top: 35px;
		text-align: center;
		width: 100%;

		font-size: 12px;
		font-style: normal;
		font-weight: 400;
		line-height: 120%;
		color: ${theme.colors.secondary};
	}
`

export const LabelSVG = styled.svg`
	.path1 {
		fill: #0a0909;
	}

	.path2 {
		fill: #333333;
	}
`

export const InfoCardPartner = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;

	max-width: 251.037px;
	height: 63px;
	margin: 0px 16.5px;
	margin-top: 35px;
`
export const Title = styled.h3`
	font-size: 16px;
	font-style: normal;
	font-weight: 700;
	line-height: 120%;

	color: #1f1d1d;
`
export const Desc = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 120%;
	color: #211d1d;
`
