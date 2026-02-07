import React from 'react'

import { CreatableSelect } from 'chakra-react-select'

type SelectProps = React.ComponentProps<typeof CreatableSelect>

interface CustomCreatableSelectProps extends SelectProps {
	isStatic?: boolean
}

const components = {
	DropdownIndicator: null,
}

export default function CustomCreatableSelect({
	chakraStyles,
	...props
}: CustomCreatableSelectProps) {
	return (
		<CreatableSelect
			components={components}
			isClearable
			isMulti
			menuIsOpen={false}
			className='inputMultSelect'
			chakraStyles={{
				...chakraStyles,
				container: (provided) => ({
					...provided,
					width: { base: '100%', md: 'initial' },
				}),
				control: (provided) => ({
					...provided,
					...chakraStyles?.control,
					borderRadius: '6px',
				}),
				placeholder: (provided) => ({
					...provided,
					_dark: {
						color: 'rgba(255, 255, 255, 0.3)',
					},
				}),
			}}
			{...props}
		/>
	)
}
