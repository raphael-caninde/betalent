'use client'

import { theme } from '@/styles/theme'
import Link from 'next/link'
import styled from 'styled-components'

export const StyledLink = styled(Link)`
	width: 100%;
	max-width: 294px;
	min-height: 332px;
	z-index: 10;
`

export const ContainerCard = styled.div`
	position: relative;
	width: 100%;
	max-width: 294px;
	min-height: 332px;
	border-radius: 8px;

	background: ${theme.colors.secondary};
	box-shadow: 0px 4px 15px 0px rgba(0, 0, 0, 0.05);
	border-radius: 4px;
`

export const ImagePartner = styled.img`
	width: 100%;
	max-width: 294px;
	height: 207px;
	border-radius: 4px 4px 0px 0px;

	position: absolute;
	bottom: auto;
	top: 0px;
	z-index: 9;
`

export const ImagePartnerFake = styled.div`
	width: 100%;
	max-width: 294px;
	height: 207px;
	border-radius: 4px 4px 0px 0px;

	position: absolute;
	bottom: auto;
	top: 0px;
	z-index: 9;
`

export const LabelCardContainer = styled.div`
	width: 115.295px;
	height: 84.313px;
	position: relative;
	left: -19px;
	z-index: 10;

	span {
		position: absolute;
		top: 35px;
		text-align: center;
		width: 100%;

		font-size: 12px;
		font-style: normal;
		font-weight: 500;
		line-height: 120%;
		color: ${theme.colors.secondary};

		display: flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
	}
`

interface LabelSVGProps {
	path1: string
	path2: string
}

export const LabelSVG = styled.svg<LabelSVGProps>`
	.path1 {
		fill: ${(props) => props.path1};
	}

	.path2 {
		fill: ${(props) => props.path2};
	}
`

export const InfoCardPartner = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;

	max-width: 251.037px;
	height: 63px;
	margin: 0px 16px;
	margin-top: 134px;
`
export const Title = styled.h3`
	font-size: 16px;
	font-style: normal;
	font-weight: 700;
	line-height: 120%;

	color: #1f1d1d;
`
export const Desc = styled.p`
	font-size: 16px;
	font-style: normal;
	font-weight: 500;
	line-height: 20px;
	color: ${theme.colors.neutral80};

	display: flex;
	align-items: center;
	gap: 4px;
`
