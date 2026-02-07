import styled, { keyframes } from 'styled-components'
import * as Dialog from '@radix-ui/react-dialog'
import { Button, Icon } from '@/components/atoms'
import { theme } from '@/styles/theme'

const slideInFromRight = keyframes`
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
`
const slideOutToRight = keyframes`
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(100%);
  }
`
export const Overlay = styled(Dialog.Overlay)`
	position: fixed;
	inset: 0;
	background-color: rgba(0, 0, 0, 0.65);
`

export const Content = styled(Dialog.Content)<{ closing?: boolean }>`
	display: flex;
	flex-direction: column;
	position: fixed;
	top: 0;
	right: 0;
	width: 100%;
	height: 100%;
	background: white;
	padding: 20px;
	box-shadow: -5px 0px 10px rgba(0, 0, 0, 0.1);
	animation: ${({ closing }) => (closing ? slideOutToRight : slideInFromRight)}
		300ms ease-out forwards;
	z-index: 9999;
	overflow-y: auto;
`
export const Spacer = styled.div`
	flex-grow: 1;
`
export const Header = styled.div`
	margin-top: 20px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 35px;
`

export const CloseButton = styled(Icon)``

export const Title = styled.h3`
	font-size: 20px;
	font-weight: 500;
`

export const ModalButton = styled(Button)<{ isClear?: boolean }>`
	width: 162px;
	background: ${({ isClear }) =>
		isClear ? 'transparent' : theme.colors.green3};
	border: ${({ isClear }) =>
		isClear ? `1px solid ${theme.colors.primary}` : 'none'};
	color: ${({ isClear }) =>
		isClear ? theme.colors.primary : theme.colors.secondary};
	padding: 12px;
	@media (max-width: 372px) {
		width: 140px;
	}
	&:hover {
		color: ${({ isClear }) => isClear && theme.colors.secondary};
	}
`

export const ModalButtonContainer = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 30px;
	margin-top: 20px;
`
