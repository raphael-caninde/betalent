import styled, { css } from 'styled-components'
import { theme } from '@/styles/theme'

export const ContainerTab = styled.div`
	width: 100%;
	max-width: 869px;
	height: 60px;
	display: flex;
	border-radius: 4px 4px 4px 0px;

	background: ${theme.colors.secondary};
`
interface ButtonTabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	selected?: boolean
}

export const ButtonTab = styled.button<ButtonTabProps>`
	width: 100%;

	text-align: center;
	font-size: 18px;
	font-style: normal;
	font-weight: 500;
	line-height: 24px;
	color: ${theme.colors.neutral80};
	border: none;
	background: ${theme.colors.secondary};
	border-bottom: 4px solid ${theme.colors.secondary7};
	cursor: pointer;

	transition: border-color 0.3s, color 0.3s;

	${(props) =>
		props.selected &&
		css`
			border-bottom: 4px solid ${theme.colors.primary15};
			color: ${theme.colors.primary15};
		`}

	@media (max-width: 990px) {
		padding: 11px;
		height: 71px;
	}
`
