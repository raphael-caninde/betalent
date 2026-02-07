import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const BannerContainer = styled.div`
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	gap: 16px;

	width: 100%;
	max-width: 1324px;

	padding: 14px;
	border-radius: 8px;
	background: ${theme.colors.secondary};

	h2 {
		font-size: 24px;
		font-style: normal;
		font-weight: 400;
		line-height: 133.5%;
		color: ${theme.colors.primary15};
		font-feature-settings: 'clig' off, 'liga' off;

		strong {
			font-size: 24px;
			font-style: normal;
			font-weight: 800;
			line-height: 133.5%;
		}
	}

	h3 {
		text-align: center;
		font-feature-settings: 'clig' off, 'liga' off;
		font-size: 24px;
		font-style: normal;
		font-weight: 500;
		line-height: 133.5%;

		strong {
			font-size: 24px;
			font-style: normal;
			font-weight: 900;
			line-height: 133.5%;
		}
	}

	@media (max-width: 960px) {
		flex-direction: column;
		gap: 16px;

		h3 {
			font-size: 20px;
			max-width: 296px;

			strong {
				font-size: 20px;
			}
		}
	}
`

export const ButtonWrap = styled.div`
	width: 100%;
	max-width: 444px;
	display: flex;
	gap: 16px;

	a {
		width: 100%;
	}

	button {
		width: 100%;
		height: 48px;
	}

	@media (max-width: 960px) {
		gap: 10px;
	}
`
