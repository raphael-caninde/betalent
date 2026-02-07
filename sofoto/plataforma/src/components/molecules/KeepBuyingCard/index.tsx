'use client'
import * as S from './styles'

interface KeepBuyingCardProps {
	text: string
	img: string
	value: number
	subTypeId: number
	slug: string
	orderId: string | null
}

const KeepBuyingCard = ({
	text,
	img,
	subTypeId,
	value,
	slug,
	orderId,
}: KeepBuyingCardProps) => {
	return (
		<S.ContainerCard
			href={
				subTypeId === 3
					? `/produtos-fisicos/trofeu?slug=${slug}&orderId=${
							orderId ? orderId : 'all'
					  }`
					: subTypeId === 2
					? `/produtos-fisicos/quadro-slim?slug=${slug}&orderId=${
							orderId ? orderId : 'all'
					  }`
					: `/produtos-fisicos/quadro?slug=${slug}&orderId=${
							orderId ? orderId : 'all'
					  }`
			}
		>
			<img src={img} title={text} />

			<S.Info>
				<p>{text}</p>

				{subTypeId == 3 ? (
					<div style={{ display: 'flex', justifyContent: 'space-between' }}>
						<h5>
							R${' '}
							<span>
								{value.toLocaleString('pt-br', { minimumFractionDigits: 2 })}
							</span>
						</h5>

						<h6> + de 2mil vendidos</h6>
					</div>
				) : (
					<h5>
						A partir de: R${' '}
						<span>
							{value.toLocaleString('pt-br', { minimumFractionDigits: 2 })}
						</span>
					</h5>
				)}
			</S.Info>
		</S.ContainerCard>
	)
}

export default KeepBuyingCard
