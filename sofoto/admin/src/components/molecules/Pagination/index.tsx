import {
	ArrowLeftIcon,
	ArrowRightIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from '@chakra-ui/icons'
import { Button, Flex, Text, Tooltip } from '@chakra-ui/react'

interface IPagination {
	page: number
	setPage: React.Dispatch<React.SetStateAction<number>>
	meta: {
		total: number
		lastPage: number
		firstPage: number
	}
}

export default function Pagination({ page, setPage, meta }: IPagination) {
	const firstPage = () => {
		setPage(meta?.firstPage as number)
	}

	const prevPage = () => {
		setPage(page - 1)
	}

	const nextPage = () => {
		setPage(page + 1)
	}

	const lastPage = () => {
		setPage(meta?.lastPage as number)
	}

	return (
		<Flex justifyContent='center' minWidth='100%' m={4} alignItems='center'>
			<Flex>
				<Tooltip label='Primeira página'>
					<Button
						onClick={firstPage}
						isDisabled={page === 1}
						leftIcon={<ArrowLeftIcon />}
						mr={4}
					/>
				</Tooltip>
				<Tooltip label='Página anterior'>
					<Button
						onClick={prevPage}
						isDisabled={page === 1}
						leftIcon={<ChevronLeftIcon />}
						mr={4}
					/>
				</Tooltip>
			</Flex>

			<Flex alignItems='center' mr={8}>
				<Text flexShrink='0' mr={2}>
					Página
				</Text>
				<Text fontWeight='bold' as='span' mr={2}>
					{page}
				</Text>
				<Text fontWeight='bold' as='span'>
					de {meta?.lastPage}
				</Text>
			</Flex>

			<Flex>
				<Tooltip label='Próxima página'>
					<Button
						onClick={nextPage}
						isDisabled={page === meta?.lastPage}
						leftIcon={<ChevronRightIcon />}
					/>
				</Tooltip>
				<Tooltip label='Última página'>
					<Button
						onClick={lastPage}
						isDisabled={page === meta?.lastPage}
						leftIcon={<ArrowRightIcon />}
						ml={4}
					/>
				</Tooltip>
			</Flex>
		</Flex>
	)
}
