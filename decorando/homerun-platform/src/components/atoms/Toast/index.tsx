import React, { useEffect } from 'react'

import * as Toast from '@radix-ui/react-toast'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch, useAppSelector } from '@store/hooks'

import { Icon } from '../Icon'
import { ToastAction, ToastRoot, ToastTitle, ToastViewport } from './styles'

const ToastNotification = () => {
	const {
		show,
		options: { title },
	} = useAppSelector((state) => state.notification)

	const dispatch = useAppDispatch()

	useEffect(() => {
		let timeout: NodeJS.Timeout

		if (show) {
			timeout = setTimeout(() => dispatch(notificationCreators.hide()), 3000)
		}

		return () => clearTimeout(timeout)
	}, [show, dispatch])

	return (
		<Toast.Provider swipeDirection='right'>
			<ToastRoot open={show}>
				<Icon title='Check' name='check' width={32} height={32} />
				<ToastTitle>{title}</ToastTitle>
				<ToastAction
					asChild
					onClick={() => {
						dispatch(notificationCreators.hide())
					}}
				>
					<Icon title='Close' name='close' width={17} height={17} />
				</ToastAction>
			</ToastRoot>
			<ToastViewport />
		</Toast.Provider>
	)
}

export default ToastNotification
