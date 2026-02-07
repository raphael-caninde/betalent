import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const Container = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	gap: 17px;
	margin-top: 32px;

	h2 {
		font-size: 18px;
		font-style: normal;
		font-weight: 500;
		line-height: 24px;

		color: ${theme.colors.neutral120};
	}
`
