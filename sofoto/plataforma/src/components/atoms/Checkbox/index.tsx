'use client'

import { Checkbox as RadixCheckbox } from '@radix-ui/react-checkbox'
import { CheckboxIndicator } from '@radix-ui/react-checkbox'
import styled from 'styled-components'
import Icon from '../Icon'
import { theme } from '@/styles/theme'
import { Dispatch, SetStateAction } from 'react'

interface CheckboxProps {
	label: string
	checked?: boolean
	onCheck?: Dispatch<SetStateAction<boolean>>
	error?: boolean
}

const CheckboxContainer = styled.label`
	display: flex;
	align-items: center;
`

const StyledCheckbox = styled(RadixCheckbox)`
	margin-right: 16px;

	width: 28px;
	min-width: 28px;
	min-height: 28px;
	height: 28px;
	background: #fdfdfd;

	border: 1px solid #c4c4c4;
	border-radius: 6px;
`

interface CheckboxTextProps extends React.HTMLAttributes<HTMLSpanElement> {
	error: boolean
}

const CheckboxText = styled.span<CheckboxTextProps>`
	font-size: 16px;
	color: ${(props) =>
		props.error ? theme.colors.tertiary5 : theme.colors.primary16};
	font-weight: 400;
	font-size: 16px;
	line-height: 21px;
`

const CheckboxComponent = ({
	label,
	checked,
	onCheck,
	error = false,
}: CheckboxProps) => {
	return (
		<CheckboxContainer>
			<StyledCheckbox
				checked={checked}
				onCheckedChange={(e: boolean) => {
					if (onCheck) {
						onCheck(e)
					}
				}}
			>
				<CheckboxIndicator className='CheckboxIndicator'>
					<Icon name='check' width='26' height='26' />
				</CheckboxIndicator>
			</StyledCheckbox>
			<CheckboxText error={error}>{label}</CheckboxText>
		</CheckboxContainer>
	)
}

export default CheckboxComponent
