'use client'

import styled from 'styled-components'

import { Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const InfoItemContainer = styled.div`
	display: flex;
	gap: 31px;

	@media (max-width: 620px) {
		gap: 8px;
	}
`

export const ImageUnit = styled.img`
	width: 99px;
	height: 101px;
	border-radius: 8px;
	object-fit: cover;
	object-position: 50% 0%;

	@media (max-width: 620px) {
		width: 94px;
		height: 91px;
	}
`
export const WrapperDescription = styled.div`
	display: flex;
	flex-direction: column;
	gap: 9px;

	@media (max-width: 620px) {
		gap: 8px;
	}
`
export const BoxTitleTag = styled.div`
	display: flex;
	gap: 33px;
	flex-direction: row;

	@media (max-width: 690px) {
		flex-direction: column;
		gap: 10px;
	}
`
export const TextDescription = styled(Typography.Body)`
	color: ${theme.colors.primary16};
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	span {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
		color: ${theme.colors.primary5};
	}

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`
