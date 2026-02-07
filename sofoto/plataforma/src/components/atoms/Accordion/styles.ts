'use client'

import * as AccordionPrimitive from '@radix-ui/react-accordion'
import styled, { keyframes } from 'styled-components'

export const AccordionRoot = styled(AccordionPrimitive.Root)`
	z-index: 99;
`

export const AccordionTrigger = styled(AccordionPrimitive.Trigger)`
	display: flex;
	width: 100%;
	padding: 18px 32px;
	align-items: center;
	justify-content: space-between;

	cursor: pointer;

	background: #fff;

	&[data-state='closed'] {
		border-radius: 8px;
		box-shadow: 0px 1px 4px 0px rgba(0, 0, 0, 0.06);
		border: 1px solid rgba(0, 0, 0, 0.07);
	}

	&[data-state='open'] {
		border-radius: 20px 20px 0px 0px;
		border-top: 1px solid rgba(0, 0, 0, 0.07);
		border-left: 1px solid rgba(0, 0, 0, 0.07);
		border-right: 1px solid rgba(0, 0, 0, 0.07);
		border-bottom: 0px;
	}

	&[data-state='open'] svg {
		transform: rotate(180deg);
	}
`

export const AccordionContent = styled(AccordionPrimitive.Content)`
	padding: 11px 32px 18px;
	background: #fff;

	background: #fff;

	&[data-state='open'] {
		border-radius: 0px 0px 20px 20px;
		border-top: 0px;
		border-left: 1px solid rgba(0, 0, 0, 0.07);
		border-right: 1px solid rgba(0, 0, 0, 0.07);
		border-bottom: 1px solid rgba(0, 0, 0, 0.07);
		box-shadow: 0px 3px 4px 0px rgba(0, 0, 0, 0.06);
	}

	color: #757575;
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 47px;
	letter-spacing: 0.32px;

	@media (max-width: 680px) {
		line-height: 30px;
	}
`

export const TitleAccordion = styled.h2`
	color: #212121;
	font-size: 18px;
	font-style: normal;
	font-weight: 600;
	line-height: 26px; /* 144.444% */

	@media (max-width: 680px) {
		font-size: 16px;
		font-style: normal;
		font-weight: 600;
		line-height: 26px;
		text-align: initial;
	}
`
