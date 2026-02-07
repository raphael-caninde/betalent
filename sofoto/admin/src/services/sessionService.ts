import { useCallback } from 'react'

import { LocalStorage } from '@/helpers'
import { authCreators } from '@/store/ducks/auth'
import { useAppDispatch } from '@/store/hooks'

let didInit = false

function useRestoreSession() {
	const dispatch = useAppDispatch()

	const restoreSession = useCallback(() => {
		const storage = LocalStorage.instance

		const sessionToken = storage.get('token')

		if (!sessionToken) {
			return
		}

		dispatch(authCreators.authenticate({ token: sessionToken }))
	}, [dispatch])

	if (!didInit) {
		didInit = true
		restoreSession()
	}
}

export default {
	restoreSession: useRestoreSession,
}
