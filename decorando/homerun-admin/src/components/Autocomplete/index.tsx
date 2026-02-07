import React, { useEffect, useState } from 'react'

import { Combobox } from '@headlessui/react'
import { CheckIcon, SelectorIcon } from '@heroicons/react/solid'
import classNames from 'classnames'

export interface AutocompleteOption {
	id: number | string
	name: string
	value?: number | string
}

interface AutocompleteProps {
	options: Array<AutocompleteOption>
	label?: string
	onChange: (value: AutocompleteOption) => void
	selectedId?: string | number
	absolute?: boolean
}

export default function Autocomplete({
	options,
	label,
	onChange,
	selectedId,
	absolute = true,
}: AutocompleteProps) {
	const [query, setQuery] = useState('')
	const [selectedOption, setSelectedOption] = useState({
		name: options[0].name,
		id: options[0].id,
	})
	const [useSelected, setUseSelected] = useState(true)

	useEffect(() => {
		if (selectedId) {
			const selectedOption_ = options.find((option) => option.id === selectedId)

			if (selectedOption_ && useSelected) {
				setSelectedOption({
					name: selectedOption_.name,
					id: selectedOption_.id,
				})
			}
		}
	}, [selectedId, options, useSelected])

	const filteredOption =
		query === ''
			? options
			: options.filter((option) => {
					return option.name.toLowerCase().includes(query.toLowerCase())
			  })

	return (
		<Combobox
			as='div'
			value={selectedOption}
			onChange={(
				options_: React.SetStateAction<{ name: string; id: string | number }>
			) => {
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				onChange(options_ as any)

				setSelectedOption(options_)
				setUseSelected(false)
			}}
		>
			<Combobox.Label className='block text-sm font-medium text-gray-700'>
				{label}
			</Combobox.Label>
			<div className='relative'>
				<Combobox.Input
					className='w-full rounded-md border border-gray-300 bg-white py-[6.5px] pl-3 pr-10 shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm'
					onChange={(event) => setQuery(event.target.value)}
					displayValue={(option) =>
						(option as unknown as typeof selectedOption).name as string
					}
				/>
				<Combobox.Button className='absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none'>
					<SelectorIcon className='h-5 w-5 text-gray-400' aria-hidden='true' />
				</Combobox.Button>

				{filteredOption.length > 0 && (
					<Combobox.Options
						className={`${
							absolute ? 'absolute' : 'relative'
						} z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm`}
					>
						{filteredOption.map((option) => (
							<Combobox.Option
								key={option.id}
								value={option}
								className={({ active }) =>
									classNames(
										'relative cursor-default select-none py-2 pl-3 pr-9',
										active ? 'bg-primary text-white' : 'text-gray-900'
									)
								}
							>
								{({ active, selected }) => (
									<>
										<span
											className={classNames(
												'block truncate',
												selected && 'font-semibold'
											)}
										>
											{option.name}
										</span>

										{(selected || option.id === selectedOption.id) && (
											<span
												className={classNames(
													'absolute inset-y-0 right-0 flex items-center pr-4',
													active ? 'text-white' : 'text-primary'
												)}
											>
												<CheckIcon className='h-5 w-5' aria-hidden='true' />
											</span>
										)}
									</>
								)}
							</Combobox.Option>
						))}
					</Combobox.Options>
				)}
			</div>
		</Combobox>
	)
}
