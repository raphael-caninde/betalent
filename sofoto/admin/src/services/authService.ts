import { LoginModel } from '@/models'
import { authRepository } from '@/repositories'
import { authCreators } from '@/store/ducks/auth'
import { useAppDispatch } from '@/store/hooks'

function useSignIn() {
	const dispatch = useAppDispatch()

	const [_signIn, { isLoading }] = authRepository.useSignInMutation()

	async function execute({ ...data }: LoginModel.Request) {
		const payload = await _signIn(data).unwrap()

		dispatch(authCreators.authenticate({ token: payload.token }))
	}

	return { execute, isLoading }
}

export default {
	signIn: useSignIn,
}
