import { Modal } from '@/components/organisms'
import { useAddNavigationName } from '@/hooks'
import { OrderModel } from '@/models'
import { orderRepository } from '@/repositories'
import { uploadImageCreators } from '@/store/ducks/uploadImage'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { useToast } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import s3Service from './s3Service'

function useListOrders({ page }: OrderModel.ListRequest) {
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!
	const { data, isLoading } = orderRepository.useListOrdersQuery({
		page,
		teamId: _user.team.id,
	})

	return { data, isLoading }
}

async function copyToClipboard(text: string): Promise<void> {
	if (navigator.clipboard && navigator.clipboard.writeText) {
		await navigator.clipboard.writeText(text)

		return
	}

	const textArea = document.createElement('textarea')

	textArea.value = text

	textArea.style.position = 'fixed'
	textArea.style.top = '0'
	textArea.style.left = '0'
	textArea.style.width = '2em'
	textArea.style.height = '2em'
	textArea.style.padding = '0'
	textArea.style.border = 'none'
	textArea.style.outline = 'none'
	textArea.style.boxShadow = 'none'
	textArea.style.background = 'transparent'

	document.body.appendChild(textArea)
	textArea.focus()
	textArea.select()

	try {
		const successful = document.execCommand('copy')

		if (!successful) {
			throw new Error('Não foi possível copiar o texto')
		}
	} catch (err) {
		throw new Error('Falha ao copiar para a área de transferência')
	} finally {
		document.body.removeChild(textArea)
	}
}

function useCopyImages({ orderId }: OrderModel.CopyImagesRequest) {
	const toast = useToast()
	const [_copyImages] = orderRepository.useCopyImagesMutation()

	async function execute() {
		try {
			const data = await _copyImages({ orderId }).unwrap()
			const textToCopy = data!.map((image) => image.code).join(',')

			try {
				await copyToClipboard(textToCopy)

				toast({
					title: 'Copiado com sucesso',
					description: 'Os códigos das imagens foram copiados com sucesso.',
					status: 'success',
					duration: 4500,
					isClosable: true,
				})
			} catch (clipboardError) {
				await NiceModal.show(Modal.Confirm, {
					title: 'Copiar códigos das imagens',
					message: textToCopy,
					buttonLabel: 'Copiar',
					variant: 'brand',
					onConfirm: async () => {
						try {
							await copyToClipboard(textToCopy)
							toast({
								title: 'Copiado com sucesso',
								description:
									'Os códigos das imagens foram copiados com sucesso.',
								status: 'success',
								duration: 4500,
								isClosable: true,
							})
						} catch (e) {
							toast({
								title: 'Selecione e copie o código manualmente',
								description:
									'Use Ctrl+C (ou Cmd+C no Mac) para copiar o código selecionado.',
								status: 'info',
								duration: 6000,
								isClosable: true,
							})
						}
					},
				})
			}
		} catch (error) {
			toast({
				title: 'Erro ao obter códigos',
				description:
					'Ocorreu um erro ao buscar os códigos. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute }
}

function useShowOrder({ id }: OrderModel.ShowRequest) {
	const { data, isLoading } = orderRepository.useShowOrderQuery({ id })

	useAddNavigationName({ name: data?.client.name, path: `/vendas/${id}` })

	return { data, isLoading }
}

function useListImages({ id }: OrderModel.ShowRequest) {
	const { data, isLoading } = orderRepository.useListImagesQuery({ id })

	return { data, isLoading }
}

function useDelivered({ id }: OrderModel.Delivered) {
	const toast = useToast()

	const [_delivered, { isLoading }] = orderRepository.useDeliveredMutation()

	async function execute() {
		try {
			await _delivered({ id }).unwrap()

			toast({
				title: 'Evento entregue',
				description: 'O evento foi entregue com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao entregar pedido.',
				description:
					'Ocorreu um erro ao entregar o pedido. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useGetSingedUploadUrl() {
	const [getSignedUploadUrl, { data }] =
		orderRepository.useGetSignedUploadUrlMutation()

	async function execute(_data: OrderModel.SignedUploadUrlRequest) {
		const { url } = await getSignedUploadUrl(_data).unwrap()

		return { url }
	}

	return { execute, data }
}

function useSendImageToServer() {
	const [sendImageToServer, { isLoading }] =
		orderRepository.useSendImageToServerMutation()

	async function execute(_data: OrderModel.SendImageToServer) {
		await sendImageToServer(_data).unwrap()
	}

	return { execute, isLoading }
}

function useUploadImage() {
	const dispatch = useAppDispatch()
	const { execute: getSignedUploadUrl } = useGetSingedUploadUrl()
	const { execute: sendImageToS3 } = s3Service.uploadImage()
	const { execute: sendImageToServer, isLoading } = useSendImageToServer()

	async function execute(data: OrderModel.UploadImage) {
		try {
			const { url } = await getSignedUploadUrl({
				orderId: data.orderId,
				imageId: data.imageId,
				fileName: data.file.name,
			})

			await sendImageToS3({ file: data.file, url })

			await sendImageToServer({
				...data,
				treatedLink: data.file.name,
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

	return { execute, isLoading }
}

function useCreateNewOrder() {
	const toast = useToast()

	const [_createNewOrder, { isLoading }] = orderRepository.useCreateMutation()

	async function execute(data: OrderModel.Create, onSuccess: () => void) {
		try {
			await _createNewOrder(data).unwrap()

			toast({
				title: 'Pedido criado.',
				description: 'O pedido foi criado com sucesso.',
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

function useMarkAsPaid({ id, type }: OrderModel.MarkAsPaid) {
	const toast = useToast()

	const [_markAsPaid, { isLoading }] = orderRepository.useMarkAsPaidMutation()

	async function execute() {
		try {
			await _markAsPaid({ id, type }).unwrap()

			toast({
				title: 'Pedido marcado como pago.',
				description: 'O pedido foi marcado como pago com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useVerify() {
	const [valityEmail] = orderRepository.useVerifyMutation()

	async function execute(_data: OrderModel.VerifyRequest) {
		const { name, telephone } = await valityEmail(_data).unwrap()

		return { name, telephone }
	}

	return { execute }
}

function useGetQRCode({ id }: OrderModel.ShowRequest) {
	const [_paymentData] = orderRepository.usePaymentDataMutation()
	const toast = useToast()

	async function execute() {
		const data = await _paymentData({ id }).unwrap()

		await NiceModal.show(Modal.Confirm, {
			title: 'Código pix:',
			message: data.qrCode,
			buttonLabel: 'Copiar',
			variant: 'brand',
			onConfirm: async () => {
				await navigator.clipboard.writeText(data!.qrCode)
				toast({
					title: 'Código pix copiado!',
					description: 'O código pix foi copiado com sucesso.',
					status: 'success',
					duration: 4500,
					isClosable: true,
				})
			},
		})
	}

	return { execute }
}

function useDownloadImage({
	productId,
	orderId,
	imageName,
}: OrderModel.GetImageUrlServiceRequest) {
	const [_imageUrl] = orderRepository.useGetImageUrlMutation()

	async function execute() {
		const data = await _imageUrl({ productId, orderId }).unwrap()
		const xhr = new XMLHttpRequest()

		xhr.open('GET', data.imageUrl)
		xhr.responseType = 'blob'
		xhr.onload = () => {
			if (xhr.status === 200) {
				const blob = xhr.response
				const imageUrl = URL.createObjectURL(blob)

				const link = document.createElement('a')

				link.href = imageUrl
				link.download = imageName

				document.body.appendChild(link)
				link.click()

				document.body.removeChild(link)
				URL.revokeObjectURL(imageUrl)
			}
		}
		xhr.send()
	}

	return { execute }
}

function useCancelOrder({ id }: OrderModel.CancelOrder) {
	const toast = useToast()
	const [_cancelOrder, { isLoading }] = orderRepository.useCancelOrderMutation()

	async function execute() {
		try {
			await _cancelOrder({ id }).unwrap()
			toast({
				title: 'Pedido cancelado',
				description: 'O pedido foi cancelado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao cancelar pedido',
				description:
					'Ocorreu um erro ao cancelar o pedido. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	listOrders: useListOrders,
	showOrder: useShowOrder,
	listImages: useListImages,
	delivered: useDelivered,
	uploadImage: useUploadImage,
	copyImages: useCopyImages,
	createOrder: useCreateNewOrder,
	verify: useVerify,
	markAsPaid: useMarkAsPaid,
	getQRCode: useGetQRCode,
	downloadImage: useDownloadImage,
	cancelOrder: useCancelOrder,
}
