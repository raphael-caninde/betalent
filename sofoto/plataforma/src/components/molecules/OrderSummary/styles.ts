'use client'

import { theme } from '@/styles/theme'
import { Typography } from '@/components/atoms'
import styled from 'styled-components'

export const PriceText = styled.span`
	color: ${theme.colors.primary5};
	font-weight: 400;
	font-size: 16px;
	line-height: 100%;

	@media (max-width: 620px) {
		font-size: 14px;
		line-height: 21px;
	}
`

export const PriceBox = styled.div`
	display: flex;
	justify-content: space-between;
	color: ${theme.colors.green3};
	text-align: left;

	font-weight: 800;
	font-size: 20px;
	line-height: 30px;

	span {
		color: ${theme.colors.primary13};
		font-weight: 600;
		font-size: 24px;
		line-height: 32px;
	}

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;

		span {
			color: ${theme.colors.primary13};
			font-weight: 700;
			font-size: 16px;
			line-height: 20px;
		}
	}
`

export const DiscountText = styled.span`
	color: ${theme.colors.tertiary5} !important;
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

