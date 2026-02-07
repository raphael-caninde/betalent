import { useNavigate } from 'react-router-dom'

import { ForgotPasswordModel } from '@/models'
import { forgotPasswordRepository } from '@/repositories'
import { useToast } from '@chakra-ui/react'

function useSendCode() {
	const toast = useToast()
	const navigate = useNavigate()

	const [_sendCode, { isLoading }] =
		forgotPasswordRepository.useSendCodeMutation()

	async function execute(data: ForgotPasswordModel.SendCode) {
		await _sendCode(data).unwrap()
		navigate('/alterar-senha')
		toast({
			title: 'Código enviado.',
			description: 'Nós enviamos um código para o seu email.',
			status: 'success',
			duration: 4500,
			isClosable: true,
		})
	}

	return { execute, isLoading }
}

function useChangePassword() {
	const toast = useToast()

	const navigate = useNavigate()

	const [_changePassword, { isLoading }] =
		forgotPasswordRepository.useChangePasswordMutation()

	async function execute(data: ForgotPasswordModel.ChangePassword) {
		await _changePassword(data).unwrap()
		navigate('/entrar')
		toast({
			title: 'Senha atualizada.',
			description: 'A sua senha foi atualizada com sucesso.',
			status: 'success',
			duration: 4500,
			isClosable: true,
		})
	}

	return { isLoading, execute }
}

export default { sendCode: useSendCode, changePassword: useChangePassword }
