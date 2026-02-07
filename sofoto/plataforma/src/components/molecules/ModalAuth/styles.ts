'use client'

import { Icon } from '@/components/atoms'
import * as Tabs from '@radix-ui/react-tabs'
import styled from 'styled-components'

export const TabClose = styled.div`
	width: 100%;
	display: flex;
	justify-content: flex-end;
	padding: 21px 21.7px;
	background-color: #262120;
	color: white;
`

export const TabsRoot = styled(Tabs.Root)`
	display: flex;
	flex-direction: column;
	width: 100%;
	padding: 44px 64px 115px;
`

export const TabsList = styled(Tabs.List)`
	display: flex;
	border-bottom: 4px solid #c4c4c4;
	margin-bottom: 48px;
	position: relative;
`

export const TabsTrigger = styled(Tabs.Trigger)`
	all: unset;
	font-family: inherit;
	background-color: white;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	user-select: none;

	font-family: 'Inter';
	font-style: normal;
	font-weight: 700;
	font-size: 32px;
	line-height: 44px;
	color: #86898b;
	cursor: pointer;

	&:hover {
		color: gray;
	}
	&[data-state='active'] {
		color: #1b1817;

		&::after {
			content: '';
			position: absolute;
			bottom: -4px;
			width: 50%;
			height: 4px;
			background: #1b1817;
		}
	}
`

export const TabsContent = styled(Tabs.Content)`
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	padding: 20;
	background-color: white;
	outline: none;
	&:focus {
		box-shadow: 0 0 0 1px black;
	}
`

export const Flex = styled.div`
	display: flex;
	width: 100%;
`

export const Form = styled.form`
	display: flex;
	justify-content: space-between;
	flex-wrap: wrap;
	width: 100%;
`

export const Fieldset = styled.fieldset`
	all: unset;
	margin-bottom: 15;
	width: 100%;
	display: flex;
	flex-direction: column;
	justify-content: flex-start;
`

export const FieldsetSingUp = styled(Fieldset)`
	max-width: 196px;
`

export const Label = styled.label`
	font-family: 'Inter';
	font-style: normal;
	font-weight: 500;
	font-size: 16px;
	line-height: 20px;
	color: #333333;
	padding-bottom: 15px;
`

export const Input = styled.input`
	width: 100%;
	padding: 16px 16px;
	margin-bottom: 32px;

	background: #fdfdfd;
	border: 1px solid #dfdede;
	border-radius: 44px;

	font-family: 'Inter';
	font-style: normal;
	font-weight: 400;
	font-size: 16px;
	letter-spacing: 0.05em;
	color: #86898b;
`

export const Button = styled.button`
	all: unset;
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	padding: 14px 16px;

	width: 425px;
	background: #262120;
	border-radius: 44px;

	font-family: 'Inter';
	font-style: normal;
	font-weight: 500;
	font-size: 20px;
	line-height: 19px;
	color: #fdfdfd;

	cursor: pointer;
`
export const StyledIcon = styled(Icon)`
	margin-left: 10px;
	cursor: pointer;
`
