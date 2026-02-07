import { PriceModel } from '@/models'
import priceRepository from '@/repositories/priceRepository'
import { useToast } from '@chakra-ui/react'

function useListPrices({ teamId }: WithTeamIdParams) {
	const { data, isLoading, isSuccess } = priceRepository.useListQuery({
		teamId,
	})

	return { data, isLoading, isSuccess }
}

function useCreateNewPrice() {
	const toast = useToast()

	const [_createNewOrder, { isLoading }] = priceRepository.useCreateMutation()

	async function execute(data: PriceModel.PriceCreate, onSuccess: () => void) {
		try {
			await _createNewOrder(data).unwrap()

			toast({
				title: 'Preços adicionados.',
				description: 'Os preços foram adicionados com sucesso.',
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

export default {
	listPrices: useListPrices,
	createPrice: useCreateNewPrice,
}
