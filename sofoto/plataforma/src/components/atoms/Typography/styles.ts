'use client'

import styled, { css } from 'styled-components'

import { theme } from '@/styles/theme'

interface TypographyProps {
	color?: string
	size?: string
	weight?: string
	height?: string
	small?: string
	medium?: string
	large?: string
	huge?: string
	light?: string
}

export const Body = styled.p<TypographyProps>`
	letter-spacing: 0em;

	font-size: ${(props) => props.size || '22px'};
	color: ${(props) => props.color || `${theme.colors.secondary}`};
	font-weight: ${(props) => props.weight || '400'};
	line-height: ${(props) => props.height || '31.48px'};

	${(props) =>
		props.small &&
		css`
			font-size: 16px;
			line-height: 20px;
		`}

	${(props) =>
		props.medium &&
		css`
			font-size: 20px;
			line-height: 26px;
			font-weight: 500;
		`}

	${(props) =>
		props.large &&
		css`
			font-size: 24px;
			line-height: 34px;
		`}
`

export const Title = styled.h1<TypographyProps>`
	font-weight: ${(props) => props.weight || '400'};
	font-size: ${(props) => props.size || '48px'};
	color: ${(props) => props.color || `${theme.colors.secondary}`};

	letter-spacing: 0em;
	line-height: 53px;

	${(props) =>
		props.small &&
		css`
			font-size: 48px;
			font-weight: 700;
			line-height: 75px;
		`}

	${(props) =>
		props.medium &&
		css`
			font-size: 56px;
			font-weight: 400;
			line-height: 87px;
		`}

	${(props) =>
		props.large &&
		css`
			font-size: 65px;
			font-weight: 800;
			line-height: 72px;
		`}

	${(props) =>
		props.huge &&
		css`
			font-size: 94px;
			font-weight: 800;
			line-height: 70%;

			letter-spacing: 0.01em;
		`}
`

export const Subtitle = styled.h3<TypographyProps>`
	line-height: 35px;
	letter-spacing: 0.01em;

	font-weight: ${(props) => props.weight || '400'};
	font-size: ${(props) => props.size || '32px'};
	color: ${(props) => props.color || `${theme.colors.secondary}`};

	${(props) =>
		props.light &&
		css`
			font-weight: 300;
			font-size: 32px;
			line-height: 44px;
		`}

	${(props) =>
		props.small &&
		css`
			font-weight: 700;
			font-size: 32px;
			line-height: 44px;
		`}

	${(props) =>
		props.medium &&
		css`
			font-weight: 700;
			font-size: 40px;
			line-height: 39px;
		`}

	${(props) =>
		props.large &&
		css`
			font-size: 52px;
			font-weight: 800;
			line-height: 72px;
		`}
`
