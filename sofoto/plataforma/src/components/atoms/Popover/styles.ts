'use client'

import styled, { css } from 'styled-components'

import Button from '../Button'
import { Popover } from '@headlessui/react'
import { theme } from '@/styles/theme'
import Link from 'next/link'

export const Wrapper = styled.div`
	position: relative;
	width: 100%;
`
export const ContainerWraperItemLink = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: flex-start;
	gap: 16px;
`

export const WrapperItemLink = styled(Link)`
	display: flex;
	width: 100%;
	gap: 10px;

	min-width: 148px;
`
export const WrapperItemButton = styled.button`
	all: unset;
	display: flex;
	width: 100%;
	gap: 10px;

	min-width: 148px;

	cursor: pointer;

	&:hover {
		cursor: pointer;
	}
`

export const Box = styled.div`
	display: flex;
	flex-direction: column;
	overflow: hidden;

	background: #fdfdfd;
	box-shadow: 0px 0px 4px rgba(0, 0, 0, 0.25);
	border-radius: 12px;

	padding: 34px 32px;
	gap: 16px;
	width: 100%;
`

export const Panel = styled(Popover.Panel)`
	position: absolute;
	left: 50%;
	z-index: 10;
	margin-top: 0.8rem;
	z-index: 100;

	transform: translateX(-50%);

	div.iconTriangle {
		position: absolute;
		top: -10px;
		right: 48px;
	}
`
export const ButtonPopover = styled(Popover.Button)`
	all: unset;
`
export const ButtonSignOut = styled(Button)`
	all: unset;
	cursor: pointer;

	&:hover {
		all: unset;
		cursor: pointer;
	}
`

export const Divider = styled.hr`
	border: none;
	border-top: 1px solid ${theme.colors.secondary6};
	margin: 1px;
	width: 100%;
`
