'use client'

import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { Container } from './styles'

interface CircularProgressProps {
	percentage: number
}

export const CircularProgress = ({ percentage }: CircularProgressProps) => {
	return (
		<Container>
			<div style={{ width: 107, height: 107 }}>
				<CircularProgressbar
					value={percentage}
					text={`${percentage}%`}
					strokeWidth={5}
					styles={buildStyles({
						strokeLinecap: 'butt',
						textSize: '20px',
						pathTransitionDuration: 0.5,
						pathColor: `rgba(33,150,83, ${percentage / 100})`,
						textColor: '#000',
						trailColor: '#d6d6d6',
						backgroundColor: '#219653',
					})}
				/>
			</div>

			<h2>Carregando...</h2>
		</Container>
	)
}
