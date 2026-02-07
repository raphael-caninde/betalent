'use client'

import { theme } from '@/styles/theme'
import Link, { LinkProps } from 'next/link'
import styled, { css } from 'styled-components'

interface DefaultLinkProps extends LinkProps {
	color?: string
	headerlinks?: boolean
	footerlinks?: boolean
	loginlinks?: boolean
}

const DefaultLink = styled(Link)<DefaultLinkProps>`
	font-size: 16px;
	line-height: 24px;
	display: block;
	text-underline-offset: 4px;
	cursor: pointer;
	inline-size: max-content;

	text-decoration: none;

	transition: all 300ms;

	color: ${(props) => props.color || '#000000'};

	${(props) =>
		props.headerlinks &&
		css`
			font-size: 16px;
			line-height: 19px;
			text-decoration: none;
			color: ${theme.colors.secondary};

			&:hover {
				text-decoration: underline;
				font-weight: 700;
				transition: all 300ms;
			}
		`}

	${(props) =>
		props.footerlinks &&
		css`
			font-size: 16px;
			line-height: 19px;
			text-decoration: none;
			color: ${theme.colors.secondary};

			&:hover {
				text-decoration: underline;
				transition: all 300ms;
			}
		`}

	${(props) =>
		props.loginlinks &&
		css`
			font-weight: 400;
			font-size: 16px;
			line-height: 21px;
			color: ${theme.colors.tertiary};
			text-decoration: underline;
		`}
`

export default DefaultLink
