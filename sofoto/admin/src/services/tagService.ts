import { useDispatch } from 'react-redux'

import { TagModel } from '@/models'
import { filtersRepository, tagRepository } from '@/repositories'
import { useToast } from '@chakra-ui/react'

function useListTags() {
	const { data, isLoading } = tagRepository.useListQuery({
		page: 1,
	})

	return { data, isLoading }
}

function useCreateNewTag() {
	const dispatch = useDispatch()
	const toast = useToast()

	const [_createNewTag, { isLoading }] = tagRepository.useCreateMutation()

	async function execute(data: TagModel.Create, onSuccess: () => void) {
		try {
			await _createNewTag(data).unwrap()

			dispatch(filtersRepository.util.invalidateTags(['filter']))

			toast({
				title: 'Tag criada.',
				description: 'A tag foi criada com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useDeleteTag({ id, teamId }: TagModel.Delete) {
	const toast = useToast()

	const [_deleteTag, { isLoading }] = tagRepository.useDeleteMutation()

	async function execute() {
		try {
			await _deleteTag({ id, teamId }).unwrap()

			toast({
				title: 'Tag deletada.',
				description: 'A tag foi deletada com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao deletar tag.',
				description:
					'Ocorreu um erro ao deletar a tag. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	list: useListTags,
	create: useCreateNewTag,
	delete: useDeleteTag,
}
