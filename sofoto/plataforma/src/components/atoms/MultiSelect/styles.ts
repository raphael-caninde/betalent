'use client'

// import { theme } from '@/styles/theme'
import { Listbox } from '@headlessui/react'
import styled from 'styled-components'

import Icon from '../Icon'

export const ChevronUpDownIcon = styled(Icon)`
	width: 24px;
	height: 24px;

	z-index: 11;
`

export const ListWrapper = styled.div``

export const BoxButton = styled.div`
	width: 100%;
`

export const ListboxLabel = styled(Listbox.Label)`
	font-weight: 500;
	font-size: 16px;
	line-height: 19px;

	color: #333333;
`

export const ListboxButton = styled(Listbox.Button)`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	align-items: center;
	padding: 13px 16px;

	width: 100%;
	min-width: 187px;
	gap: 8px;

	margin-top: 16px;

	background: #262120;

	border: 1px solid #f2f2f2;
	border-radius: 12px;

	font-weight: 400;
	font-size: 14px;
	line-height: 20px;
	letter-spacing: 0.05em;
	color: #ffffff;

	&.unselected {
		background: #fff;
		border: 1px solid #dfdede;
		color: #86898b;
	}

	&[aria-expanded='true'] {
		border: 1px solid #262120;
		/* color: #0c0c0c; */
		color: #86898b;
	}
`

export const ListSpan = styled.span`
	display: block;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;

	font-size: 14px;
	line-height: 20px;
`

export const ListboxOptions = styled(Listbox.Options)`
	position: absolute;
	margin-top: 8px;
	overflow: auto;
	width: inherit;
	max-height: 600px;
	max-width: inherit;

	border: 1px solid #dfdede;
	border-radius: 12px;

	z-index: 100;

	@media (max-width: 1100px) {
		max-height: 260px;
	}
`

export const ListboxOption = styled(Listbox.Option)`
	position: relative;
	width: 100%;
	min-width: 48px;

	cursor: default;
	user-select: none;
	padding: 0.5rem 1rem;

	color: #1c1c1e;
	background-color: #ffffff;

	font-weight: 400;
	font-size: 14px;
	line-height: 20px;
	letter-spacing: 0.05em;

	display: flex;
	align-items: center;
	justify-content: space-between;

	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;

	&[aria-disabled='true'] {
		color: #dfdede;
		&:hover {
			background-color: #fdfdfd;
		}
	}

	&:hover {
		background-color: #dfdede;
	}

	&[aria-selected='true'] {
		background-color: #262120;
		color: #ffffff;
	}
`

export const ListboxNone = styled.span`
	position: relative;
	width: 100%;
	min-width: inherit;

	cursor: default;
	user-select: none;
	padding: 0.5rem 1rem;

	font-weight: 400;
	font-size: 14px;
	line-height: 20px;
	letter-spacing: 0.05em;

	display: flex;
	align-items: center;
	justify-content: space-between;

	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;

	color: #dfdede;
	background-color: #fdfdfd;
`

export const ContainerSelect = styled.div`
	position: relative;
	float: left;
	width: 100%;
`
