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

	@media (max-width: 680px) {
		padding: 20px;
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
	width: 48px;
	height: 48px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;

	position: absolute;
	right: 32px;

	border-radius: 100px;
	background: ${theme.colors.secondary5};
	border: none;

	cursor: pointer;
`

export const ButtonRemove = styled.button`
	display: flex;
	width: 48px;
	height: 48px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;

	position: absolute;
	top: 4px;
	left: 88px;

	border-radius: 100px;
	background: ${theme.colors.secondary5};
	border: none;

	cursor: pointer;

	@media (max-width: 680px) {
		width: 32px;
		height: 32px;
		left: 55px;
		top: 10px;

		svg {
			transform: scale(0.7);
		}
	}
`

export const Title = styled.h2`
	font-size: 24px;
	font-style: normal;
	font-weight: 500;
	line-height: 32px;

	margin-top: 9px;
	margin-bottom: 23px;

	color: ${theme.colors.neutral120};
	font-feature-settings: 'clig' off, 'liga' off;
`

export const DropzoneContainer = styled.div`
	aside {
		position: absolute;
	}

	@media (max-width: 680px) {
		aside {
			display: none;
		}
	}
`

interface DropzoneDivProps {
	isDragAccept: boolean
	isDragReject: boolean
}

const getColor = (props: DropzoneDivProps) => {
	if (props.isDragAccept) {
		return '#e5f5ec'
	}
	if (props.isDragReject) {
		return '#f9dadc'
	}
	return theme.colors.secondary
}

export const DropzoneDiv = styled.div<DropzoneDivProps>`
	width: 100%;
	max-width: 1243px;
	height: 212px;

	border: 1px dashed #000;

	background: ${(props) => getColor(props)};

	h6 {
		font-size: 18px;
		font-style: normal;
		font-weight: 500;
		line-height: 24px;
		color: ${theme.colors.neutral120};

		text-align: center;
		margin-top: 40px;
	}

	p {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: 20px;
		color: ${theme.colors.primary11};

		text-align: center;
		margin-top: 16px;
	}

	@media (max-width: 680px) {
		height: 123px;

		h6,
		p {
			display: none;
		}
	}
`

export const ButttonDesk = styled.button`
	display: flex;
	width: 100%;
	max-width: 330px;
	height: 52px;
	padding: 14px 0px;
	justify-content: center;
	align-items: center;
	gap: 16px;
	flex-shrink: 0;
	margin: 20px auto;

	border-radius: 8px;
	background: ${theme.colors.primary5};

	text-align: center;
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;
	color: #fdfdfd;

	cursor: pointer;

	&:hover {
		opacity: 0.9;
	}

	@media (max-width: 680px) {
		display: none;
	}
`

export const ButttonMobile = styled.button`
	display: none;
	width: 100%;
	max-width: 228px;
	height: 52px;
	padding: 14px 0px;
	justify-content: center;
	align-items: center;
	gap: 16px;
	flex-shrink: 0;
	margin: 0px auto;

	position: relative;
	top: 26%;

	border-radius: 8px;
	background: ${theme.colors.primary5};

	text-align: center;
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;
	color: #fdfdfd;

	cursor: pointer;

	&:hover {
		opacity: 0.9;
	}

	@media (max-width: 680px) {
		display: flex;
	}
`

export const FileImageContainer = styled.div`
	position: relative;

	@media (max-width: 680px) {
		left: 40%;
	}
`

export const FileImageDropContainer = styled.div`
	display: none;

	@media (max-width: 680px) {
		display: block;
	}
`

export const ImageUpload = styled.img`
	width: 121px;
	height: 117.73px;
	margin-top: 24px;
	border-radius: 8px;
	object-fit: cover;

	@media (max-width: 680px) {
		width: 71px;
		height: 69.081px;
	}
`

export const TextDropzonePic = styled.h6`
	max-width: 903px;
	margin: 0px auto;
	margin-left: 171px;
	margin-top: 20px;
	margin-bottom: 61px;

	font-size: 14px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
	color: ${theme.colors.primary16};

	text-align: center;

	@media (max-width: 1100px) {
		margin-left: 150px;
	}

	@media (max-width: 680px) {
		margin-bottom: 32px;
		margin-left: 0px;
		margin-top: 6px;
		text-align: initial;
	}
`

export const CheckboxContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 27px auto;

	@media (max-width: 960px) {
		margin: 10px auto;
	}

	@media (max-width: 680px) {
		margin-bottom: 44px;
	}
`

export const ButtonsContainer = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 8px;

	width: 100%;
	max-width: 552px;
	margin: 0px auto;

	@media (max-width: 680px) {
		gap: 14px;
	}
`
