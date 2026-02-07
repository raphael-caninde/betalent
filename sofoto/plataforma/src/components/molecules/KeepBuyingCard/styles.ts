'use client'

import { theme } from '@/styles/theme'
import styled from 'styled-components'
import Link from 'next/link'

export const ContainerCard = styled(Link)`
	display: flex;
	width: 294px;
	height: 302px;
	flex-direction: column;

	cursor: pointer;

	align-items: center;
	flex-shrink: 0;
	border-radius: 4px;

	box-shadow: 0px 4px 15px 0px rgba(0, 0, 0, 0.05);

	img {
		width: 294px;
		height: 207px;
		object-fit: cover;

		border-radius: 4px 4px 0px 0px;
	}

	@media (max-width: 680px) {
		width: 100%;
		height: auto;

		img {
			width: 100%;
			height: auto;
		}
	}
`

export const Info = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
	width: 100%;

	margin-top: 8px;
	padding: 0px 8px 0px 16px;

	p {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: 20px;

		color: ${theme.colors.primary2};
	}

	h5 {
		font-size: 20px;
		font-style: normal;
		font-weight: 500;
		line-height: 26px;
		span {
			font-weight: 700;
		}

		color: ${theme.colors.primary2};
	}

	div {
		h6 {
			font-size: 16px;
			font-style: normal;
			font-weight: 500;
			line-height: 20px;

			color: ${theme.colors.neutral80};
		}
	}

	@media (max-width: 680px) {
		padding-bottom: 13px;
	}
`
