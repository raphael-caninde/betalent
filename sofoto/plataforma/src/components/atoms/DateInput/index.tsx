import * as S from './styles'
import React, { forwardRef } from 'react'
interface DateInputProps {
	value?: string
	onChange?: (value: string) => void
	onClick?: () => void
	isModal?: boolean
}
const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
	({ value, onClick, isModal }, ref) => {
		return (
			<S.Container onClick={onClick}>
				<S.Label isModal={isModal}>Data do evento</S.Label>
				<S.Input ref={ref} value={value} readOnly isModal={isModal} />
				<S.Calendar name='calendar' />
			</S.Container>
		)
	}
)

export default DateInput
