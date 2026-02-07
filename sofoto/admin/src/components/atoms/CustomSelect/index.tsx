import React from 'react'

import { Select } from 'chakra-react-select'

type SelectProps = React.ComponentProps<typeof Select>

interface CustomSelectProps extends SelectProps {
	isStatic?: boolean
	isOrder?: boolean
}

export default function CustomSelect({
	isStatic,
	isOrder,
	chakraStyles,
	...props
}: CustomSelectProps) {
	return (
		<Select
			variant='filled'
			noOptionsMessage={() => 'Sem opções'}
			chakraStyles={{
				...chakraStyles,
				container: (provided) => ({
					...provided,
					width: { base: '100%', md: 'initial' },
				}),
				control: (provided) => ({
					...provided,
					...chakraStyles?.control,
					borderRadius: isOrder ? '6px' : '16px',
					backgroundColor: isOrder && 'transparent',
					border: isOrder && '1px solid  #66696d26 !important',
					_hover: {
						backgroundColor: isOrder && 'transparent',
					},
					_dark: {
						border: isOrder && '1px solid #5f677498 !important',
					},
				}),
				menu: (provided) => ({
					...provided,
					...chakraStyles?.menu,
					position: isStatic ? 'static' : 'absolute',
					zIndex: 1000,
				}),
				menuList: (provided) => ({
					...provided,
					maxH: '165px',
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
