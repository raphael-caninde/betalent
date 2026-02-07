'use client'

import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

const CountdownContainer = styled.div`
	display: flex;
	align-items: center;
	width: 295px;

	p {
		margin-right: 10px;
	}
`

const Countdown = () => {
	const [countdown, setCountdown] = useState(600)

	useEffect(() => {
		const timer = setInterval(() => {
			setCountdown((prevCountdown) => {
				if (prevCountdown === 1) {
					clearInterval(timer)
				}
				return prevCountdown - 1
			})
		}, 1000)

		return () => {
			clearInterval(timer)
		}
	}, [])

	const formatCountdown = () => {
		const minutes = Math.floor(countdown / 60)
		const seconds = countdown % 60

		return `${minutes.toString().padStart(2, '0')}:${seconds
			.toString()
			.padStart(2, '0')}`
	}

	return (
		<CountdownContainer>
			<p>O código expira em:</p>
			<span>{formatCountdown()}</span>
		</CountdownContainer>
	)
}

export default Countdown
