import * as yup from 'yup'

export default class GatewaySchema {
	static connect = yup.object({
		clientId: yup.string().required('O valor é obrigatório'),
		clientSecret: yup.string().required('O valor é obrigatório'),
		pixKey: yup.string().required('O valor é obrigatório'),
	})
}
