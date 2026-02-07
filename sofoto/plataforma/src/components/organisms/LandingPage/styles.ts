'use client'

import styled from 'styled-components'

import Image from 'next/image'

export const BgItems1 = styled.img`
	position: absolute;
	right: 68px;
	top: 646px;
	z-index: 1;

	@media (max-width: 680px) {
		display: none;
	}
`

export const BgItems2 = styled.img`
	position: absolute;
	right: 0px;
	top: 81%;

	@media (max-width: 680px) {
		display: none;
	}
`

export const BgItems3 = styled.img`
	position: absolute;
	top: 80%;

	@media (max-width: 680px) {
		display: none;
	}
`
export const BgItems4 = styled.img`
	position: absolute;
	right: 0px;
	bottom: inherit;
	transform: translate(0px, -134px);

	@media (max-width: 680px) {
		display: none;
	}
`
