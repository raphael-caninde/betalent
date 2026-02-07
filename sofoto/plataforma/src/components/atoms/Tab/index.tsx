'use client'

import React from 'react'
import * as S from './styles'

interface PropsTab {
	selected: string
	setSelected: (string: string) => void
}

export default function Tab({ selected, setSelected }: PropsTab) {
	return (
		<S.ContainerTab>
			<S.ButtonTab
				selected={selected === 'delivered'}
				onClick={() => {
					setSelected('delivered')
				}}
			>
				Pedidos concluídos
			</S.ButtonTab>
			<S.ButtonTab
				selected={selected === 'pending'}
				onClick={() => {
					setSelected('pending')
				}}
			>
				Pedidos pendentes
			</S.ButtonTab>
		</S.ContainerTab>
	)
}
