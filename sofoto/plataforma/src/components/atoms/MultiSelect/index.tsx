'use client'

import { Listbox } from '@headlessui/react'
import * as S from './styles'

export interface SelectOption {
	item: string
	value: string
	unavailable?: boolean
}

interface MultiSelectProps {
	label?: string
	options: SelectOption[]
	selected: SelectOption[] | string[]
	onChange: (values: SelectOption[]) => void
	placeholder?: string
	styledIcon?: boolean
	nameIcon?: string
	style?: React.CSSProperties
}

export default function MultiSelect({
	label,
	options,
	selected,
	onChange,
	placeholder,
	styledIcon,
	nameIcon,
	style,
}: MultiSelectProps) {
	const isSelectedArrayOfIds =
		selected.length > 0 && typeof selected[0] === 'string'

	const selectedItems = isSelectedArrayOfIds
		? ((selected as string[])
				.map((id) => options.find((option) => option.value === id))
				.filter(Boolean) as SelectOption[])
		: (selected as SelectOption[])

	const handleChange = (newValues: SelectOption[]) => {
		onChange(newValues)
	}

	return (
		<S.ContainerSelect>
			<Listbox value={selectedItems} onChange={handleChange} multiple>
				{({ open }) => (
					<S.BoxButton>
						{label && <S.ListboxLabel>{label}</S.ListboxLabel>}
						<S.ListboxButton
							style={style}
							className={selectedItems.length > 0 ? '' : 'unselected'}
						>
							<S.ListSpan>
								{selectedItems.length > 0
									? selectedItems.map((s) => s.item).join(', ')
									: placeholder}
							</S.ListSpan>
							{styledIcon ? (
								<S.ChevronUpDownIcon
									name={nameIcon}
									width='24'
									height='24'
									aria-hidden='true'
								/>
							) : (
								<S.ChevronUpDownIcon
									name={open ? 'chevron-up' : 'chevron-down'}
									width='24'
									height='24'
									aria-hidden='true'
								/>
							)}
						</S.ListboxButton>

						<S.ListboxOptions>
							{options.length > 0 ? (
								options.map((option, idx) => (
									<S.ListboxOption
										key={idx}
										value={option}
										disabled={option.unavailable}
									>
										<span className={option.unavailable ? '.unavailable' : ''}>
											{option.item}
										</span>
									</S.ListboxOption>
								))
							) : (
								<S.ListboxNone>
									<span>Não há itens</span>
								</S.ListboxNone>
							)}
						</S.ListboxOptions>
					</S.BoxButton>
				)}
			</Listbox>
		</S.ContainerSelect>
	)
}
