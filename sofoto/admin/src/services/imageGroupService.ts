import { useNavigate } from 'react-router-dom'

import { ImageGroupModel } from '@/models'
import { imageGroupRepository } from '@/repositories'
import { groupCreators } from '@/store/ducks/group'
import { useAppDispatch } from '@/store/hooks'
import { useToast } from '@chakra-ui/react'

function useMountGroup() {
	const dispatch = useAppDispatch()
	const toast = useToast()
	const [mount, { isLoading }] = imageGroupRepository.useMountMutation()

	async function execute(data: ImageGroupModel.Mount) {
		try {
			toast({ id: 'saving', title: 'Salvando ...', status: 'loading' })

			void mount(data).unwrap()

			toast.close('saving')

			dispatch(groupCreators.success())

			toast({ title: 'Imagens agrupadas!', status: 'success', duration: 4500 })
		} catch (error) {
			toast.close('saving')
		}
	}

	return { execute, isLoading }
}

function useAsyncMountGroup() {
	const [mount, { isLoading }] = imageGroupRepository.useMountMutation()

	async function execute(data: ImageGroupModel.Mount) {
		try {
			await mount(data).unwrap()
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useAppendGroup() {
	const dispatch = useAppDispatch()
	const toast = useToast()
	const [mount, { isLoading }] = imageGroupRepository.useAppendMutation()

	async function execute(data: ImageGroupModel.Append) {
		try {
			toast({ id: 'saving', title: 'Salvando ...', status: 'loading' })

			await mount(data).unwrap()

			toast.close('saving')

			dispatch(groupCreators.success())

			toast({ title: 'Imagens agrupadas!', status: 'success', duration: 4500 })
		} catch (error) {
			toast.close('saving')
		}
	}

	return { execute, isLoading }
}

function useUnmountGroup() {
	const dispatch = useAppDispatch()
	const toast = useToast()
	const [unMount, { isLoading }] = imageGroupRepository.useUnmountMutation()

	async function execute(data: Omit<ImageGroupModel.Unmount, 'all'>) {
		try {
			toast({ id: 'saving', title: 'Desfazendo ...', status: 'loading' })

			await unMount({ ...data, all: true }).unwrap()

			toast.close('saving')

			dispatch(groupCreators.success())

			toast({ title: 'Grupo desfeito!', status: 'success', duration: 4500 })
		} catch (error) {
			toast.close('saving')
		}
	}

	return { execute, isLoading }
}

function useRemoveFromGroup() {
	const dispatch = useAppDispatch()
	const toast = useToast()
	const [unMount, { isLoading }] = imageGroupRepository.useUnmountMutation()

	async function execute(data: Omit<ImageGroupModel.Unmount, 'all'>) {
		try {
			toast({
				id: 'saving',
				title: 'Removendo do grupo ...',
				status: 'loading',
			})

			await unMount({ ...data, all: false }).unwrap()

			toast.close('saving')

			dispatch(groupCreators.success())

			toast({
				title: 'Imagem removida do grupo!',
				status: 'success',
				duration: 4500,
			})
		} catch (error) {
			toast.close('saving')
		}
	}

	return { execute, isLoading }
}

function useGetGroupTags(group: string, eventId: number) {
	const navigate = useNavigate()
	const [_tags] = imageGroupRepository.useGroupTagsMutation()

	async function execute() {
		try {
			const data = await _tags({ group }).unwrap()

			navigate(
				`/eventos/${eventId}?mainTypesTag=${
					data?.mainTags.id || ''
				}&subTypesTags=${data?.subTags?.id || ''}&genericsTags=${data?.generics
					?.map((generic) => generic.id)
					.join(',')}`
			)
		} catch (err) {
			//
		}
	}

	return { execute }
}

export default {
	mount: useMountGroup,
	unMount: useUnmountGroup,
	removeFromGroup: useRemoveFromGroup,
	append: useAppendGroup,
	getGroupTags: useGetGroupTags,
	asyncMountGroup: useAsyncMountGroup,
}
