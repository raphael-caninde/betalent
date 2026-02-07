import { useDispatch } from 'react-redux'

import { PreviewModel } from '@/models'
import { filtersRepository, previewRepository } from '@/repositories'
import { groupCreators } from '@/store/ducks/group'
import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch } from '@/store/hooks'
import AddTags from '@/views/Admin/Event/components/AddTags'
import EditTags from '@/views/Admin/Event/components/EditTags'
import { useToast } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import s3Service from './s3Service'

function useGetSingedUploadUrl() {
	const [getSignedUploadUrl, { data }] =
		previewRepository.useGetSignedUploadUrlMutation()

	async function execute(_data: PreviewModel.SignedUploadUrlRequest) {
		try {
			const { url } = await getSignedUploadUrl(_data).unwrap()

			return { url }
		} catch (error) {
			return { error: 'Image alredy exists' }
		}
	}

	return { execute, data }
}

function useGetFreeSignedUploadUrl() {
	const [getSignedUploadUrl, { data }] =
		previewRepository.useGetFreeSignedUploadUrlMutation()

	async function execute(_data: PreviewModel.FreeSignedUploadUrlRequest) {
		try {
			const { url } = await getSignedUploadUrl(_data).unwrap()

			return { url }
		} catch (error) {
			return { error: 'Image alredy exists' }
		}
	}

	return { execute, data }
}

function useSendImageToServer() {
	const [sendImageToServer] = previewRepository.useSendImageToServerMutation()

	async function execute(_data: PreviewModel.SendImageToServer) {
		await sendImageToServer(_data).unwrap()
	}

	return { execute }
}

function useSendFreeImageToServer() {
	const [sendFreeImageToServer] =
		previewRepository.useSendFreeImageToServerMutation()

	async function execute(_data: PreviewModel.SendFreeImageToServer) {
		await sendFreeImageToServer(_data).unwrap()
	}

	return { execute }
}

function useFastSendImageToServer() {
	const [sendImageToServer] =
		previewRepository.useFastSendImageToServerMutation()

	async function execute(_data: PreviewModel.FastSendImageToServer) {
		await sendImageToServer(_data).unwrap()
	}

	return { execute }
}

function useUploadImage() {
	const dispatch = useAppDispatch()

	const { execute: getSignedUploadUrl } = useGetSingedUploadUrl()
	const { execute: sendImageToS3 } = s3Service.uploadImage()
	const { execute: sendImageToServer } = useSendImageToServer()

	async function execute(data: PreviewModel.UploadImage) {
		try {
			const { url } = await getSignedUploadUrl({
				id: data.id,
				fileName: data.file.name,
			})

			if (!url) throw new Error()

			await sendImageToS3({ file: data.file, url })

			await sendImageToServer({
				...data,
				fileName: data.file.name,
				code: data.file.code.replace(/\D/g, ''),
				takenAt: data.file.takenAt,
			})

			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
				})
			)
		} catch (error) {
			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
					error: { filename: data.file.name },
				})
			)
		}
	}

	return { execute }
}

function useFreeUploadImage() {
	const dispatch = useAppDispatch()

	const { execute: getSignedUploadUrl } = useGetFreeSignedUploadUrl()
	const { execute: sendImageToS3 } = s3Service.uploadImage()
	const { execute: sendFreeImageToServer } = useSendFreeImageToServer()

	async function execute(data: PreviewModel.FreeUploadImage) {
		try {
			const { url } = await getSignedUploadUrl({
				id: data.id,
				fileName: data.file.name,
				code: data.code,
				takenAt: data.takenAt,
			})

			if (url) {
				await sendImageToS3({ file: data.file, url })
			}

			await sendFreeImageToServer({
				id: data.id,
				fileName: data.file.name,
				code: data.file.code.replace(/\D/g, ''),
				takenAt: data.file.takenAt,
				tags: data?.tags || data.file?.tags,
				tagsToUpdate: data.tagsToUpdate,
				status: data.status,
				ownerId: data.ownerId,
				withTags: data.withTags,
			})

			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
				})
			)
		} catch (error) {
			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
					error: { filename: data.file.name },
				})
			)
		}
	}

	return { execute }
}

function useFasterUploadImage() {
	const dispatch = useAppDispatch()

	const { execute: getSignedUploadUrl } = useGetSingedUploadUrl()
	const { execute: sendImageToS3 } = s3Service.uploadImage()
	const { execute: sendImageToServer } = useFastSendImageToServer()

	async function execute(data: PreviewModel.FastUploadImage) {
		try {
			const { url } = await getSignedUploadUrl({
				id: data.id,
				fileName: data.file.name,
			})

			if (!url) {
				throw new Error()
			}

			await sendImageToS3({ file: data.file, url })

			await sendImageToServer({
				...data,
				tags: data.file.tags!,
				fileName: data.file.name,
				code: data.file.code.replace(/\D/g, ''),
				takenAt: data.file.takenAt,
			})

			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
				})
			)
		} catch (error) {
			dispatch(
				uploadImageCreators.processed({
					step: 'uploading',
					error: { filename: data.file.name },
				})
			)
		}
	}

	return { execute }
}

function useList({ page = 1, ...payload }: PreviewModel.ListRequest) {
	const { data, isLoading, isFetching } = previewRepository.useListQuery({
		page,
		...payload,
	})

	return { data: data?.data, meta: data?.meta, isLoading, isFetching }
}

function useEditTags() {
	const toast = useToast()

	const [editTags, { isLoading }] = previewRepository.useEditTagsMutation()

	async function execute(data: PreviewModel.EditTags) {
		try {
			await editTags(data).unwrap()

			void NiceModal.hide(EditTags)
			toast({
				title: 'Tags editadas com sucesso!',
				status: 'success',
				duration: 4500,
			})
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useAddTags() {
	const dispatch = useAppDispatch()
	const toast = useToast()

	const [addTags, { isLoading }] = previewRepository.useAddTagsMutation()

	async function execute(data: PreviewModel.AddTags) {
		try {
			await addTags(data).unwrap()

			void NiceModal.hide(AddTags)

			dispatch(groupCreators.success())

			toast({
				title: 'Tags adicionadas com sucesso!',
				status: 'success',
				duration: 4500,
			})
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useRemove() {
	const dispatch = useDispatch()
	const toast = useToast()
	const [destroy, { isLoading }] = previewRepository.useRemoveMutation()

	async function execute(data: PreviewModel.Remove) {
		dispatch(filtersRepository.util.invalidateTags(['ownerFilter']))
		try {
			toast({
				id: 'saving',
				title: 'Removendo imagem ...',
				status: 'loading',
			})

			await destroy(data).unwrap()

			toast.close('saving')

			toast({
				title: 'Imagem removida!',
				status: 'success',
				duration: 4500,
			})
		} catch (error) {
			toast.close('saving')
		}
	}

	return { execute, isLoading }
}

function useVerifyTags() {
	const [verify, { isLoading }] = previewRepository.useVerifyTagsMutation()

	async function execute(data: PreviewModel.VerifyTags) {
		try {
			await verify(data).unwrap()
		} catch (error) {
			throw new Error(
				(error as { data: string }).data || 'Erro ao verificar tags'
			)
		}
	}

	return { execute, isLoading }
}

function useRemoveMany() {
	const dispatch = useDispatch()
	const toast = useToast()
	const [destroyMany, { isLoading }] = previewRepository.useRemoveManyMutation()

	async function execute(data: PreviewModel.RemoveMany) {
		dispatch(filtersRepository.util.invalidateTags(['ownerFilter']))
		try {
			toast({
				id: 'saving',
				title: 'Removendo imagens...',
				status: 'loading',
			})

			await destroyMany(data).unwrap()

			toast.close('saving')

			dispatch(groupCreators.success())

			toast({
				title: 'Imagens removidas!',
				status: 'success',
				duration: 4500,
			})
		} catch (error) {
			toast.close('saving')

			toast({
				title: 'Erro ao remover imagens!',
				status: 'error',
				duration: 4500,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	uploadImage: useUploadImage,
	fastUploadImage: useFasterUploadImage,
	freeUploadImage: useFreeUploadImage,
	list: useList,
	editTags: useEditTags,
	remove: useRemove,
	addTags: useAddTags,
	verifyTags: useVerifyTags,
	removeMany: useRemoveMany,
}
