import styled from 'styled-components'

export const ContainerEmptyCart = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 54px 165px;
	gap: 48px;

	width: 90%;
	max-width: 1302px;
	margin: 0 auto;
	min-height: 521px;

	background: #ffffff;
	border-radius: 20px;

	@media (max-width: 960px) {
		padding: 54px 21px 23px 21px;
	}
`

export const ContainerTitle = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 16px;

	width: 100%;
	max-width: 641px;
`

export const TitleEmptyCart = styled.h5`
	font-style: normal;
	font-weight: 700;
	font-size: 20px;
	line-height: 26px;

	display: flex;
	align-items: center;
	text-align: center;

	color: #272727;
`

export const DescEmptyCart = styled.h6`
	font-style: normal;
	font-weight: 500;
	font-size: 20px;
	line-height: 26px;

	display: flex;
	align-items: center;
	text-align: center;

	color: #272727;
`
