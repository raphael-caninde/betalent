import { useNavigate } from 'react-router-dom'

import { Formatters } from '@/helpers'
import { useAddNavigationName } from '@/hooks'
import { EventModel } from '@/models'
import { eventRepository } from '@/repositories'
import { useToast } from '@chakra-ui/react'

function useListEvents(payload: EventModel.ListRequest) {
	const { data, isLoading, isSuccess } = eventRepository.useListQuery({
		team: payload.team,
		notPublished: payload.notPublished,
	})

	return { data, isLoading, isSuccess }
}

function useShowEvent({ id }: EventModel.ShowRequest) {
	const { data, isLoading } = eventRepository.useShowQuery({ id })

	useAddNavigationName({ name: data?.title, path: `/eventos/${id}` })

	return { data, isLoading }
}

function useCreateNewEvent() {
	const toast = useToast()

	const [_createNewEvent, { isLoading }] = eventRepository.useCreateMutation()

	async function execute(data: EventModel.Create, onSuccess: () => void) {
		data.occurredAt = Formatters.date(data.occurredAt, 2)

		const formData = new FormData()

		formData.set('occurredAt', data.occurredAt)
		formData.set('eventAddress', data.eventAddress)
		formData.set('eventEnd', data.eventEnd)
		formData.set('eventStart', data.eventStart)
		formData.set('title', data.title)
		formData.set('eventId', data.eventId?.toString() || '')
		formData.set('type', data.type)
		if (data.eventBanner) {
			formData.set('eventBanner', data.eventBanner)
		}

		try {
			await _createNewEvent(formData as EventModel.CreateRequest).unwrap()

			toast({
				title: 'Evento criado.',
				description: 'O evento foi criado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			toast({
				title: 'Erro ao criar evento.',
				description:
					'Ocorreu um erro ao criar o evento. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useDeleteEvent({ id }: EventModel.Delete) {
	const navigate = useNavigate()
	const toast = useToast()

	const [_deleteEvent, { isLoading }] = eventRepository.useDeleteMutation()

	async function execute() {
		try {
			await _deleteEvent({ id }).unwrap()

			toast({
				title: 'Evento deletado.',
				description: 'O evento foi deletado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			navigate('/eventos')
		} catch (error) {
			toast({
				title: 'Erro ao deletar evento.',
				description:
					'Ocorreu um erro ao deletar o evento. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useUpdateEvent({ id, body }: EventModel.Update) {
	const toast = useToast()

	const [_updateEvent, { isLoading }] = eventRepository.useUpdateMutation()

	const { execute: addNavigationName } = useAddNavigationName()

	async function execute(data: EventModel.Create, onSuccess: () => void) {
		data.occurredAt = Formatters.date(data.occurredAt, 2)

		const formData = new FormData()

		formData.set('occurredAt', data.occurredAt)
		formData.set('eventAddress', data.eventAddress)
		formData.set('eventEnd', data.eventEnd)
		formData.set('eventStart', data.eventStart)
		formData.set('eventId', data.eventId?.toString() || '')
		formData.set('type', data.type)
		if (data.title !== body.title && body.title !== '') {
			formData.set('title', data.title)
		}

		if (data.eventBanner) {
			formData.set('eventBanner', data.eventBanner)
		}

		try {
			await _updateEvent({
				id,
				body: formData as EventModel.CreateRequest,
			}).unwrap()

			addNavigationName({ name: data.title, path: `/eventos/${id}` })

			toast({
				title: 'Evento atualizado.',
				description: 'O evento foi atualizado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			toast({
				title: 'Erro ao atualizar evento.',
				description:
					'Ocorreu um erro ao atualizar o evento. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function usePublishEvent() {
	const toast = useToast()

	const [_publishEvent, { isLoading }] = eventRepository.usePublishMutation()

	async function execute(data: EventModel.PublishRequest) {
		try {
			await _publishEvent(data).unwrap()

			toast({
				title: data.isPublished ? 'Evento despublicado' : 'Evento publicado.',
				description: data.isPublished
					? 'O evento foi despublicado com sucesso'
					: 'O evento foi publicado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: data.isPublished
					? 'Erro ao despublicar evento.'
					: 'Erro ao publicar evento.',
				description: data.isPublished
					? 'Ocorreu um erro ao despublicar o evento. Por favor, tente novamente.'
					: 'Ocorreu um erro ao publicar o evento. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useRemoveCacheEvent() {
	const toast = useToast()

	const [_removeCacheEvent, { isLoading }] =
		eventRepository.useRemoveCacheMutation()

	async function execute(data: EventModel.RemoveCacheRequest) {
		try {
			await _removeCacheEvent(data).unwrap()

			toast({
				title: 'Cache removido.',
				description: 'O cache das imagens foi removido com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao remover cache.',
				description:
					'Ocorreu um erro ao remover o cache das imagens. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useAutoGrouper() {
	const toast = useToast()

	const [_autoGrouper, { isLoading }] = eventRepository.useAutoGrouperMutation()

	async function execute(data: EventModel.AutoGrouperRequest) {
		try {
			await _autoGrouper(data).unwrap()

			toast({
				title: 'Auto agrupamento realizado.',
				description: 'O auto agrupamento foi realizado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao realizar auto agrupamento.',
				description:
					'Ocorreu um erro ao realizar o auto agrupamento. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	list: useListEvents,
	show: useShowEvent,
	create: useCreateNewEvent,
	delete: useDeleteEvent,
	update: useUpdateEvent,
	publish: usePublishEvent,
	removeCache: useRemoveCacheEvent,
	autoGrouper: useAutoGrouper,
}
