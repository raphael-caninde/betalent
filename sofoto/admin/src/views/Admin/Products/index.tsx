import { useEffect, useMemo, useState } from 'react'

import { Pagination } from '@/components/molecules'
import productRepository from '@/repositories/productRepository'
import { Loading } from '@/views/Loading'
import { SearchIcon } from '@chakra-ui/icons'
import {
	Box,
	Flex,
	Input,
	InputGroup,
	InputRightAddon,
	useColorModeValue,
} from '@chakra-ui/react'
import debounce from 'lodash.debounce'

import ProductsList from './components/ProductsList'

export default function Products() {
	const [page, setPage] = useState(1)
	const [search, setSearch] = useState<string>('')

	const { data, isLoading, isSuccess } = productRepository.useListProductsQuery(
		{
			page,
			search,
		}
	)

	const handleChange = (e: React.FocusEvent<HTMLInputElement, Element>) => {
		setPage(1)
		setSearch(e.target.value)
	}

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	const debouncedResults = useMemo(() => {
		return debounce(handleChange, 300)
	}, [])

	useEffect(() => {
		return () => {
			debouncedResults.cancel()
		}
	})

	if (isLoading) {
		return <Loading />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<Flex minWidth='100%' gap='16px' wrap='wrap'>
				<InputGroup width={{ base: '100%', md: 'max-content' }}>
					<Input
						type='text'
						placeholder='nome'
						variant='outline'
						_placeholder={{
							color: colors.textInputPlaceholder,
						}}
						width={{ base: '100%', md: 'max-content' }}
						textColor={colors.textInput}
						onChange={debouncedResults}
					/>
					<InputRightAddon>
						<SearchIcon />
					</InputRightAddon>
				</InputGroup>

				{isSuccess && (
					<ProductsList
						captions={[
							'id',
							'Nome',
							'Preço',
							'Prazo para entrega',
							'Tamanho',
							'Tipo',
						]}
						data={data}
					/>
				)}
			</Flex>
			{isSuccess && data && (
				<Pagination page={page} setPage={setPage} meta={data.meta} />
			)}
		</Box>
	)
}
