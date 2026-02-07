'use client'

import 'react-circular-progressbar/dist/styles.css'
import { Container, ProgressContainer } from './styles'
import Icon from '../../Icon'

export const ProgressComplete = () => {
	return (
		<Container>
			<ProgressContainer>
				<Icon
					name='checkmarkGreen'
					title='Carrinho'
					width='40px'
					height='40px'
				/>
			</ProgressContainer>

			<h2>Carregamento concluído!</h2>
		</Container>
	)
}
