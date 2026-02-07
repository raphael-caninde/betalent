'use client'

import Link from 'next/link'
import Button from '../Button'
import Icon from '../Icon'
import {
	ContainerEmptyCart,
	TitleEmptyCart,
	DescEmptyCart,
	ContainerTitle,
} from './styles'

const EmptyCartComponent = () => {
	return (
		<ContainerEmptyCart>
			<Icon name='empty-cart' width='226px' height='188px' />

			<ContainerTitle>
				<TitleEmptyCart>Seu carrinho está vazio.</TitleEmptyCart>
				<DescEmptyCart>
					Aproveite, vá até o evento e adicione suas melhores fotos. Após clique
					em comprar ou adicionar ao carrinho e realize sua compra :)
				</DescEmptyCart>
			</ContainerTitle>

			<Link style={{ width: '100%' }} href='/eunagarupa/galeria'>
				<Button green>Voltar para a página inicial</Button>
			</Link>
		</ContainerEmptyCart>
	)
}

export default EmptyCartComponent
