import { useAppSelector } from '@/store/hooks'
import * as yup from 'yup'

const TagSchema = () => {
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const create = yup.object({
		title: yup.string().required('Campo obrigatório'),
		teamId: yup
			.number()
			.test('is-master', 'Por favor, selecione uma opção.', (value) => {
				if (['master'].includes(_user?.role)) {
					return value !== undefined && value !== null
				}

				return true
			}),
		type: yup.string().required('Por favor, selecione uma opção.'),
		parentId: yup.number().when('type', {
			is: (val: string) => val === 'subType',
			then: (schema) => schema.required('Por favor, selecione uma opção.'),
		}),
	})

	return create
}

export default TagSchema
