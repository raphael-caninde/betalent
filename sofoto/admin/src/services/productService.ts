import { ProductModel } from '@/models'
import { EditProduct, ListRequest } from '@/models/product.model'
import productRepository from '@/repositories/productRepository'
import { useToast } from '@chakra-ui/react'

function useListProducts({ page, search }: ListRequest) {
	const { data, isLoading, isSuccess } = productRepository.useListProductsQuery(
		{ page, search }
	)

	return { data, isLoading, isSuccess }
}

function useEditProduct({ id, body }: EditProduct) {
	const toast = useToast()

	const [_updateProduct, { isLoading }] =
		productRepository.useEditProductMutation()

	async function execute(data: ProductModel.Create, onSuccess: () => void) {
		try {
			await _updateProduct({ id, body: { ...body, ...data } }).unwrap()

			toast({
				title: 'Produto editado',
				description: 'Produto editado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			toast({
				title: 'Erro ao editar produto.',
				description:
					'Ocorreu um erro ao editar o produto. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	listProducts: useListProducts,
	editProduct: useEditProduct,
}
