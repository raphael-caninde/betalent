import { theme } from '@/styles/theme'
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
	max-width: 643px;
	padding: 25;
	animation: ${contentShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
	padding: 32px;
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

export const ButtonClose = styled.button`
	display: flex;
	width: 26px;
	height: 26px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;

	position: absolute;
	right: 32px;

	border: none;
	background: transparent;

	cursor: pointer;
`

export const AlertCepContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 32px;

	h2 {
		font-family: var(--font-roboto-mono);
		text-align: center;
		font-feature-settings: 'clig' off, 'liga' off;
		font-size: 24px;
		font-style: normal;
		font-weight: 500;
		line-height: 32px;
		color: ${theme.colors.neutral120};
	}

	p {
		text-align: center;
		font-size: 16px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;
		color: ${theme.colors.primary2};
	}

	button {
		display: flex;
		height: 48px;
		padding: 14px 32px;
		justify-content: center;
		align-items: center;
		gap: 16px;

		border-radius: 12px;
		height: 48px;
	}
`
