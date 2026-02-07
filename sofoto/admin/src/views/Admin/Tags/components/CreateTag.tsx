import { useForm } from 'react-hook-form'

import { CustomSelect } from '@/components/atoms'
import { useTags } from '@/hooks'
import { TagModel } from '@/models'
import { teamRepository } from '@/repositories'
import TagSchema from '@/schemas/Tag'
import { filtersService, tagService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import {
	Button,
	Flex,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Modal as ModalPrimitive,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const messages = {
	title: 'Criar Tag',
	name: 'Tag',
	namePlaceholder: 'Nome da tag',

	teamId: 'Time',
	teamIdPlaceholder: 'Time da tag',

	type: 'Tipo',
	typePlaceholder: 'Tipo da tag',

	parentId: 'Tag principal',
	parentIdPlaceholder: 'Tag principal',

	close: 'Fechar',
}

const CreateTag = NiceModal.create(() => {
	const modal = useModal()
	const { execute: createNewTag, isLoading } = tagService.create()
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const create = TagSchema()

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
		getValues,
	} = useForm<TagModel.Create>({
		resolver: yupResolver(create),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	const { data: dataTeam = { data: [] } } = ['master'].includes(_user.role)
		? teamRepository.useListQuery({})
		: {}

	const { teamTags, mainTypeTags, subTypeTags } = useTags()

	const { mainTypes } = filtersService.listAllTags({
		mainTypeId: mainTypeTags?.selected?.value,
	})

	const onTypeChange = (option: Option<string>) => {
		setValue('type', option.value as 'mainType' | 'subType' | 'generic')
	}

	const onTeamChange = (option: Option<string>) => {
		setValue('teamId', option.value)
	}

	const onSubTypeChange = (option: Option<number>) => {
		setValue('parentId', option.value)
	}

	const types = [
		{
			label: 'Principal',
			value: 'mainType',
		},
		{
			label: 'Secundário',
			value: 'subType',
		},
		{
			label: 'Genérico',
			value: 'generic',
		},
		{
			label: 'Cor',
			value: 'color',
		},
	]

	const onSubmit = handleSubmit(async (data) => {
		await createNewTag(data, () => {
			reset()
			teamTags.reset()
			mainTypeTags.reset()
			void onClose()
		})
	})

	return (
		<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
			<ModalOverlay />
			<form onSubmit={onSubmit}>
				<ModalContent
					maxWidth={{ base: '95%', md: '600px' }}
					maxH={{ base: '75%' }}
					overflowY='auto'
				>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						{messages.title}
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody>
						<Flex gap='12px' direction='column'>
							<FormControl isInvalid={!!errors.title}>
								<FormLabel>{messages.name}</FormLabel>
								<Input
									placeholder={messages.namePlaceholder}
									{...register('title')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.title?.message}</FormErrorMessage>
							</FormControl>

							{['master'].includes(_user.role) &&
								dataTeam?.data?.length > 0 && (
									<FormControl isInvalid={!!errors.teamId}>
										<FormLabel>{messages.teamId}</FormLabel>
										<CustomSelect
											placeholder='Selecione um time'
											variant='filled'
											value={teamTags.selected}
											onChange={(newValue) => {
												onTeamChange(newValue as Option<string>)
												teamTags.dispatch(newValue as typeof teamTags.selected)
											}}
											isClearable
											options={(dataTeam?.data || []).map(
												(_team: { id: number; name: string }) => ({
													label: _team.name,
													value: _team.id,
												})
											)}
										/>
										<FormErrorMessage>
											{errors.teamId?.message}
										</FormErrorMessage>
									</FormControl>
								)}

							<FormControl isInvalid={!!errors.type}>
								<FormLabel>{messages.type}</FormLabel>
								<CustomSelect
									placeholder='Selecione um tipo'
									variant='filled'
									value={mainTypeTags.selected}
									onChange={(newValue) => {
										onTypeChange(newValue as Option<string>)
										mainTypeTags.dispatch(
											newValue as typeof mainTypeTags.selected
										)
									}}
									isClearable
									options={types}
								/>
								<FormErrorMessage>{errors.type?.message}</FormErrorMessage>
							</FormControl>

							{getValues('type') === 'subType' && (
								<FormControl isInvalid={!!errors.parentId}>
									<FormLabel>{messages.parentId}</FormLabel>
									<CustomSelect
										placeholder='Selecione um subtipo'
										variant='filled'
										value={subTypeTags.selected}
										onChange={(newValue) => {
											onSubTypeChange(newValue as Option<number>)
											subTypeTags.dispatch(
												newValue as typeof subTypeTags.selected
											)
										}}
										isClearable
										options={mainTypes}
									/>
									<FormErrorMessage>
										{errors.parentId?.message}
									</FormErrorMessage>
								</FormControl>
							)}
						</Flex>
					</ModalBody>
					<ModalFooter mt='24px' gap='16px'>
						<Button
							isLoading={isLoading}
							variant='brand'
							type='submit'
							disabled={isLoading}
						>
							{messages.title}
						</Button>
						<Button onClick={onClose} variant='light'>
							{messages.close}
						</Button>
					</ModalFooter>
				</ModalContent>
			</form>
		</ModalPrimitive>
	)
})

export default CreateTag
