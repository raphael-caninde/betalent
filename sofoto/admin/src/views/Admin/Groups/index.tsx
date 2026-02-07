import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { CustomSelect } from '@/components/atoms'
import { Pagination } from '@/components/molecules'
import { useTags } from '@/hooks'
import { imageGroupRepository } from '@/repositories'
import { filtersService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import { Loading } from '@/views/Loading'
import { Box, Flex } from '@chakra-ui/react'

import GroupsList from './components/GroupsList'

export default function Groups() {
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const { id: eventId } = useParams()

	const [page, setPage] = useState(1)
	const [selectedTags, setSelectedTags] = useState<Array<Option<number>>>([])
	const [typeFilter, setTypeFilter] = useState<number | null>(null)
	const [subTypeFilter, setSubTypeFilter] = useState<number | null>(null)
	const [combinedTags, setCombinedTags] = useState<Array<number>>([])

	const { data: events } = filtersService.listEvents({ teamId: _user.team.id })
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { mainTypeTags, genericTags, subTypeTags, colorTags } = useTags()
	const { mainTypes, generic, subTypes, color } = filtersService.listAllTags({
		mainTypeId: typeFilter || undefined,
		eventId: Number(eventId),
	})

	const [event, setEvent] = useState<Option<number>>()

	useEffect(() => {
		const newTags = [
			...(typeFilter ? [typeFilter] : []),
			...(subTypeFilter ? [subTypeFilter] : []),
			...(Array.isArray(colorTags.selected)
				? colorTags.selected.map((tag) => tag.value)
				: []),
			...selectedTags.map((tag) => tag.value),
		]

		setCombinedTags(newTags)
	}, [typeFilter, subTypeFilter, selectedTags, colorTags.selected])

	const { data, isLoading, isSuccess } = imageGroupRepository.useListQuery({
		page,
		eventId: event?.value || '',
		tag: combinedTags,
	})

	const handleTagsChange = (newTags: Array<Option<number>>) => {
		setSelectedTags(newTags)
		genericTags.dispatch(newTags as typeof genericTags.selected)
	}

	const handleTypeChange = (newType: Option<number> | null) => {
		setTypeFilter(newType?.value || null)
		subTypeTags.reset()
	}

	const handleSubTypeChange = (newSubType: Option<number> | null) => {
		setSubTypeFilter(newSubType?.value || null)
	}

	const handleColorChange = (newColors: Array<Option<number>> | undefined) => {
		colorTags.dispatch(newColors as unknown as typeof colorTags.selected)
	}

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' gap='16px' wrap='wrap'>
				<CustomSelect
					placeholder='Selecione um evento'
					variant='filled'
					value={event}
					onChange={(newValue) => {
						setPage(1)
						setEvent(newValue as Option<number>)
					}}
					isClearable
					options={events?.map((_event: { id: number; title: string }) => ({
						label: _event.title,
						value: _event.id,
					}))}
				/>
				<CustomSelect
					placeholder='Selecione um tipo'
					variant='filled'
					value={mainTypes.find((t) => t.value === typeFilter) || null}
					onChange={(newValue) => {
						setPage(1)
						handleTypeChange(newValue as Option<number>)
					}}
					isClearable
					options={mainTypes}
				/>
				{typeFilter && subTypes && subTypes.length > 0 && (
					<CustomSelect
						placeholder='Selecione um subtipo'
						variant='filled'
						value={subTypes.find((t) => t.value === subTypeFilter) || null}
						onChange={(newValue) => {
							setPage(1)
							handleSubTypeChange(newValue as Option<number>)
						}}
						isClearable
						options={subTypes}
					/>
				)}
				<CustomSelect
					placeholder='Selecione uma ou mais tags'
					variant='filled'
					isMulti
					value={selectedTags}
					onChange={(newValue) => {
						setPage(1)
						handleTagsChange(newValue as Array<Option<number>>)
					}}
					isClearable
					options={generic}
				/>
				<CustomSelect
					placeholder='Selecione uma ou mais cores'
					variant='filled'
					isMulti
					value={colorTags.selected}
					onChange={(newValue) => {
						setPage(1)
						handleColorChange(newValue as Array<Option<number>>)
					}}
					isClearable
					options={color}
				/>
				{isSuccess && (
					<GroupsList captions={['Grupo', 'Imagens']} data={data} />
				)}
			</Flex>
			{isSuccess && data && (
				<Pagination page={page} setPage={setPage} meta={data.meta} />
			)}
		</Box>
	)
}
