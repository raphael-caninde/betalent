import { signIn } from 'next-auth/react'
import { toast } from 'react-hot-toast'
import { cartStore } from '@/store/ducks/cart'
import { useSearchParams } from 'next/navigation'

interface UseAuthLoginProps {
	callbackUrl: string | null
}

interface AuthLoginValues {
	email: string
	password?: string
	token?: string
}

export const useAuthLogin = ({ callbackUrl }: UseAuthLoginProps) => {
	const searchParams = useSearchParams()
	const urlCallback = callbackUrl || searchParams.get('callbackUrl')

	const onSubmitAuth = async ({ email, password, token }: AuthLoginValues) => {
		let result

		if (token) {
			result = await signIn('token-credentials', {
				email,
				token: token,
				redirect: false,
			})
		} else if (password) {
			result = await signIn('credentials', {
				email,
				password,
				redirect: false,
			})
		}

		if (result?.error === null) {
			if (urlCallback) {
				window.location.href = urlCallback
			} else if (cartStore.listCartItems.length > 0) {
				window.location.href = '/carrinho'
			} else {
				window.location.href = '/'
			}
		}

		if (result?.error) {
			const errorMessage = token ? 'Código inválido ou expirado' : result.error

			toast.error(errorMessage, {
				position: 'bottom-right',
			})
		}
	}

	return { onSubmitAuth }
}
