'use client'

import React, { SetStateAction, useState } from 'react'
import * as S from './styles'
import { Accordion, Input } from '@/components/atoms'

import { ListFaq } from './listFaq'

export default function FrequentlyAsked() {
	const [inputValue, setInputValue] = useState('')

	const filteredList = ListFaq.filter((item) => {
		const searchTerm = inputValue.toLowerCase()
		const title = item.title.toLowerCase()
		const desc = item.desc.toLowerCase()
		return title.includes(searchTerm) || desc.includes(searchTerm)
	})

	return (
		<main>
			<S.StyledSection>
				<S.StyledContainer>
					<S.Title small='true'>Dúvidas frequentes</S.Title>
					<S.SearchContainer>
						<Input
							searchInput={true}
							placeholder='Pesquisar'
							name='search'
							width='24'
							height='24'
							value={inputValue}
							onChange={(e: { target: { value: SetStateAction<string> } }) =>
								setInputValue(e.target.value)
							}
						/>
					</S.SearchContainer>
				</S.StyledContainer>
			</S.StyledSection>

			<S.SectionAccordion>
				<S.ContainerAccodion>
					{filteredList.map(({ desc, title }) => (
						<Accordion title={title} content={desc} key={title} />
					))}
				</S.ContainerAccodion>
			</S.SectionAccordion>
		</main>
	)
}
