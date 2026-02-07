import * as Dialog from '@radix-ui/react-dialog'
import styled, { keyframes } from 'styled-components'

const overlayShow = keyframes({
	'0%': { opacity: 0 },
	'100%': { opacity: 1 },
})

const contentShow = keyframes({
	'0%': { opacity: 0, transform: 'translate(-50%, -48%) scale(.96) ' },
	'100%': { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
})

export const DialogRoot = styled(Dialog.Root)`
	z-index: 99;
`

export const DialogOverlay = styled(Dialog.Overlay)`
	background-color: #000000ab;
	position: fixed;
	inset: 0;
	animation: ${overlayShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
`

export const DialogContent = styled(Dialog.Content)`
	z-index: 10000;
	background-color: white;
	border-radius: 12px;
	box-shadow: hsl(206 22% 7% / 35%) 0px 10px 38px -10px,
		hsl(206 22% 7% / 20%) 0px 10px 20px -15px;
	position: fixed;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	width: 90vw;
	max-width: 553px;
	padding: 25;
	animation: ${contentShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
	&:focus {
		outline: none;
	}
`

export const DialogTitle = styled(Dialog.Title)`
	margin: 0;
	font-weight: 500;
	color: blue;
	font-size: 17;
`

export const DialogDescription = styled(Dialog.Description)`
	margin: 10px 0 20px;
	color: blue;
	font-size: 15;
	line-height: 1.5;
`

export const Flex = styled.div`
	display: flex;
`

export const Button = styled.button`
	all: unset;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	border-radius: 4;
	padding: 0 15px;
	font-size: 15;
	line-height: 1;
	font-weight: 500;
	height: 35;
`

export const IconButton = styled.button`
	all: unset;
	font-family: inherit;
	border-radius: 100%;
	height: 25;
	width: 25;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	color: red;
	position: absolute;
	top: 10;
	right: 10;

	&:hover {
		background-color: #ff00fb;
	}
	&:focus {
		box-shadow: 0 0 0 2px #ff00fb;
	}
`
