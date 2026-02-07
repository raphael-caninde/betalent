import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const BannerContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	gap: 19px;

	width: 100%;
	max-width: 532px;
	height: 439px;

	padding: 20px;
	border-radius: 8px;
	background: ${theme.colors.secondary7};
	background-image: url('/images/PhisicalProducts/banner-bg.png');

	h2 {
		font-size: 24px;
		font-style: normal;
		font-weight: 400;
		line-height: 133.5%;
		color: ${theme.colors.primary15};
		font-feature-settings: 'clig' off, 'liga' off;
		text-align: center;
		max-width: 444px;

		strong {
			font-size: 24px;
			font-style: normal;
			font-weight: 800;
			line-height: 133.5%;
		}
	}

	h3 {
		max-width: 405px;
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

	p {
		font-size: 16px;
		font-style: normal;
		font-weight: 500;
		line-height: 20px;
		color: ${theme.colors.primary10};
	}

	@media (max-width: 960px) {
		flex-direction: column;
		gap: 16px;
		max-width: 100%;
		height: auto;
		padding: 13px;

		h3 {
			font-size: 20px;
			max-width: 296px;

			strong {
				font-size: 20px;
			}
		}

		img {
			width: 111px;
			height: 62.387px;
		}
	}
`

export const ButtonWrap = styled.div`
	width: 100%;
	max-width: 337px;
	display: flex;
	flex-direction: column;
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

export const ButtonFrameWrap = styled.div`
	width: 100%;
	max-width: 421px;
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
		gap: 8px;

		button {
			text-align: center;
			font-size: 16px;
			font-style: normal;
			font-weight: 500;
			line-height: 19.2px;
		}
	}
`
export const ContainerFrameImage = styled.div`
	display: flex;
	gap: 59px;

	p {
		text-align: center;

		font-size: 14px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;
		color: ${theme.colors.primary10};
	}

	@media (max-width: 680px) {
		gap: 44px;

		img {
			width: 100%;
			max-width: 115.064px;
			height: 86.298px;
		}
	}
`
