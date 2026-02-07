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
	max-width: 1308px;
	padding: 25;
	animation: ${contentShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
	padding: 32px 32px 36px 32px;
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

export const ContainerImage = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
`

export const Image = styled.img`
	width: 100%;
	max-width: 868px;
	height: 571px;
	object-fit: contain;

	border-radius: 8px;
`
export const Tools = styled.div`
	position: absolute;
	bottom: 14px;
	width: 266px;
	height: 47px;

	display: flex;
	align-items: center;
	justify-content: space-between;
	margin: 0px auto;
	padding: 0px 15px;

	border-radius: 4px;
	background: ${theme.colors.secondary};
	box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.24);

	button {
		width: 16px;
		height: 16px;
		border: none;
		background: none;
		cursor: pointer;
	}

	p {
		font-size: 12px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;

		color: ${theme.colors.primary16};
	}
`

export const ButtonClose = styled.button`
	display: flex;
	width: 48px;
	height: 48px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;
	z-index: 10000;

	position: absolute;
	right: 32px;

	border-radius: 100px;
	background: ${theme.colors.secondary5};
	border: none;

	cursor: pointer;
`
export const ButtonWrapper = styled.div`
	width: 100%;
	max-width: 1054px;
	display: flex;
	justify-content: space-between;
	gap: 20px;

	position: absolute;
	top: 50%;
`

export const PrevButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		color: ${theme.colors.gray2};
	}
`
export const NextButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		transform: rotate(180deg);
		color: ${theme.colors.gray2};
	}
`
