import { theme } from '@/styles/theme'
import styled from 'styled-components'
import Icon from '../Icon'
interface InputProps {
	isModal?: boolean
}
export const Container = styled.div`
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: center;
`

export const Input = styled.input<InputProps>`
	padding: 16px;
	padding-top: 17.5px;
	padding-bottom: 17.5px;
	width: 100%;
	border-radius: 12px;
	border: 1px solid black;
	background-color: ${({ isModal }) => (isModal ? '#ffff' : '#f5f5f5')};
	cursor: pointer;
`
export const Label = styled.label<InputProps>`
	font-family: var(--font-roboto-mono);
	font-size: 12px;
	color: ${theme.colors.primary2};
	position: absolute;
	padding-right: 1px;
	padding-left: 1px;
	left: 15px;
	top: -8px;
	background-color: ${({ isModal }) => (isModal ? '#ffff' : '#f5f5f5')};
`
export const Calendar = styled(Icon)`
	width: 20px;
	height: 20px;
	position: absolute;
	right: 16px;
	cursor: pointer;
`
