'use client'

import styled from 'styled-components'

import { theme } from '@/styles/theme'

export const ContainerImageSend = styled.div`
	display: flex;
	gap: 8px;
`
export const ImageSend = styled.img`
	width: 64px;
	height: 64px;
	border-radius: 8px;

	object-fit: cover;
`
export const ButtonMaignifier = styled.button`
	position: absolute;
	right: -11.5px;
	top: -11.5px;
	padding: 7px;

	cursor: pointer;
	border: none;
	width: 25px;
	height: 25px;
	gap: 8px;
	flex-shrink: 0;
	border-radius: 100px;
	background: ${theme.colors.secondary5};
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
