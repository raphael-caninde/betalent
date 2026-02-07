'use client'

import styled from 'styled-components'

import { Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const ContainerImageSend = styled.div`
	display: flex;
	gap: 8px;
`
export const TextDescription = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	font-weight: 500;
	font-size: 12px;
	line-height: 21px;

	margin-bottom: 0px;

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
		margin-bottom: 8px;
	}
`
export const ImageSend = styled.img`
	width: 25px;
	height: 25px;
	border-radius: 8px;

	object-fit: cover;
`
export const ContainerInfoImageSend = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
`

export const TextImageSend = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	color: ${theme.colors.primary2};
`

export const InfoImageSend = styled.p`
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	color: ${theme.colors.primary};
`
