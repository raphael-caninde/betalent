'use client'

import { Fragment } from 'react'

import { Listbox, Transition } from '@headlessui/react'

import * as S from './styles'

export interface SelectOption {
	item: string
	value: string
	unavailable?: boolean
}

interface SelectProps {
	label?: string
	onChange: (value: SelectOption & string) => void
	options: Array<SelectOption>
	selected: { item: string; value: string }
	placeholder?: string
	styledIcon?: boolean
	nameIcon?: string
	style?: React.CSSProperties
}

export default function Select({
	label,
	options,
	onChange,
	selected,
	placeholder,
	styledIcon,
	nameIcon,
	style,
}: SelectProps) {
	return (
		<S.ContainerSelect>
			<Listbox
				value={selected}
				onChange={(item) =>
					onChange(item as SelectOption & SelectOption[] & string)
				}
			>
				{({ open }) => (
					<S.BoxButton>
						<S.ListboxLabel>{label}</S.ListboxLabel>
						<>
							<S.ListboxButton
								style={style}
								className={selected && selected.item !== '' ? '' : 'unselected'}
							>
								<S.ListSpan>
									{selected && selected.item !== ''
										? selected.item
										: placeholder}{' '}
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
									options.map((option, optionsIdx) => (
										<S.ListboxOption
											key={optionsIdx}
											value={option}
											disabled={option.unavailable}
										>
											<span
												className={option.unavailable ? '.unavailable' : ''}
											>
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
						</>
					</S.BoxButton>
				)}
			</Listbox>
		</S.ContainerSelect>
	)
}

// const [selected, setSelected] = useState(people[0])
// const [selected, setSelected] = useState('')

// function handleSelect(selected) {
// 	setSelected((prevSelected) => (prevSelected === selected ? '' : selected))
// }
