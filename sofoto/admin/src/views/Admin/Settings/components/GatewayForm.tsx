import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import { MdOutlineCheckCircleOutline } from 'react-icons/md'
import { useSearchParams } from 'react-router-dom'

import { GatewayModel } from '@/models'
import { gatewayRepository, teamRepository } from '@/repositories'
import { GatewaySchema } from '@/schemas'
import mercadopagoService from '@/services/mercadopagoService'
import { useAppSelector } from '@/store/hooks'
import {
	Box,
	Button,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	Tag,
	useColorModeValue,
	useToast,
} from '@chakra-ui/react'
import { yupResolver } from '@hookform/resolvers/yup'

const SingleFileUpload = ({
	label,
	title,
	file,
	setFile,
	colors,
	check,
}: {
	label: string
	title: string
	file: File | undefined
	setFile: (newFile: File | undefined) => void
	colors: {
		inputBgColor: string
		inputBorderColor: string
	}
	check: boolean
}) => {
	const onDrop = useCallback(
		(acceptedFiles: Array<File>) => {
			if (acceptedFiles.length > 0) {
				setFile(acceptedFiles[0])
			}
		},
		[setFile]
	)

	const { getRootProps, getInputProps } = useDropzone({
		maxFiles: 1,
		onDrop,
	})

	return (
		<>
			<FormLabel>
				<Box display='flex' alignItems='center' justifyItems='center' gap={2}>
					{title}
					{(file || check) && (
						<MdOutlineCheckCircleOutline color='green' size={20} />
					)}
				</Box>
			</FormLabel>
			<Box
				bg={colors.inputBgColor}
				{...getRootProps({ className: 'dropzone' })}
				borderRadius='16px'
				py='18px'
				display='flex'
				alignItems='center'
				justifyContent='center'
				cursor='pointer'
				border='2px solid'
				borderColor={file ? 'green' : colors.inputBorderColor}
				borderStyle='dashed'
				mb='6'
			>
				<input {...getInputProps()} />
				<Box display='flex' alignItems='center' justifyContent='center' gap={3}>
					{label}
				</Box>
			</Box>
		</>
	)
}

export default function GatewayForm() {
	const colors = {
		inputBgColor: useColorModeValue('secondaryGray.200', 'navy.900'),
		inputBorderColor: useColorModeValue('navy.900', 'secondaryGray.200'),
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
		textColorPrimary: useColorModeValue('secondaryGray.900', 'white'),
	}

	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const [certificateFile, setCertificateFile] = useState<File | undefined>()
	const [certificateKeyFile, setCertificateKeyFile] = useState<
		File | undefined
	>()
	const [dataCertificate, setDataCertificate] = useState<boolean>(false)
	const [dataCertificateKey, setDataCertificateKey] = useState<boolean>(false)

	const { data, refetch } = teamRepository.useShowQuery({ id: _user.team.id })
	const [connect, { isLoading }] = gatewayRepository.useConnectMutation()
	const [searchParams] = useSearchParams()
	const { execute: setAccessToken } = mercadopagoService.setAccessToken()
	const toast = useToast()

	const {
		handleSubmit,
		register,
		setValue,
		formState: { errors },
	} = useForm<GatewayModel.ConnectGateway>({
		resolver: yupResolver(GatewaySchema.connect),
		mode: 'all',
	})

	const onSubmit = handleSubmit(async (payload) => {
		if (!certificateFile || !certificateKeyFile) {
			toast({
				title: 'Erro',
				description: 'Por favor, envie os dois arquivos.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})

			return
		}

		const body = new FormData()

		body.append('certificate', certificateFile)
		body.append('certificateKey', certificateKeyFile)

		if (payload.clientId) body.append('clientId', payload.clientId)
		if (payload.clientSecret) body.append('clientSecret', payload.clientSecret)
		if (payload.pixKey) body.append('pixKey', payload.pixKey)

		try {
			await connect({
				id: String(_user.team.id),
				body,
			})

			toast({
				title: 'Gateway conectado com sucesso.',
				description:
					'O seu gateway de pagamento foi conectado com sucesso e está pronto para uso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (err) {
			toast({
				title: 'Erro ao conectar gateway de pagamento.',
				description:
					'Ocorreu um erro ao conectar seu gateway. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		} finally {
			await refetch()
		}
	})

	useEffect(() => {
		if (data && data.gateway.id === 2 && data.gatewayData) {
			setValue('clientId', data?.gatewayData.clientId)
			setValue('clientSecret', data?.gatewayData.clientSecret)
			setValue('pixKey', data?.gatewayData.pixKey)
			if (
				data?.gatewayData.certificate &&
				data?.gatewayData.certificate.length > 0
			) {
				setDataCertificate(true)
				setDataCertificateKey(true)
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [data, _user?.team.id])

	useEffect(() => {
		if (searchParams.get('code')) {
			void setAccessToken({ code: searchParams.get('code')! })
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<form onSubmit={onSubmit}>
			<FormControl isInvalid={!!errors.clientId} mb='4'>
				<FormLabel>ClientId</FormLabel>
				<Input
					type='text'
					placeholder='Digite o clienteId.'
					{...register('clientId')}
					style={{
						color: colors.textInput,
					}}
				/>
				<FormErrorMessage>{errors.clientId?.message}</FormErrorMessage>
			</FormControl>
			<FormControl isInvalid={!!errors.clientSecret} mb='4'>
				<FormLabel>ClientSecret</FormLabel>
				<Input
					type='text'
					placeholder='Digite o clientSecret.'
					{...register('clientSecret')}
					style={{
						color: colors.textInput,
					}}
				/>
				<FormErrorMessage>{errors.clientSecret?.message}</FormErrorMessage>
			</FormControl>
			<FormControl isInvalid={!!errors.pixKey} mb='4'>
				<FormLabel>Chave pix</FormLabel>
				<Input
					type='text'
					placeholder='Digite a Chave Pix.'
					{...register('pixKey')}
					style={{
						color: colors.textInput,
					}}
				/>
				<FormErrorMessage>{errors.pixKey?.message}</FormErrorMessage>
			</FormControl>
			<FormControl mb='4'>
				<SingleFileUpload
					title='Certificado'
					label='Arraste o arquivo de Certificado ou clique aqui'
					file={certificateFile}
					setFile={setCertificateFile}
					colors={colors}
					check={dataCertificate}
				/>
			</FormControl>
			<FormControl mb='4'>
				<SingleFileUpload
					title='Chave do Certificado'
					label='Arraste o arquivo da Chave do Certificado ou clique aqui'
					file={certificateKeyFile}
					setFile={setCertificateKeyFile}
					colors={colors}
					check={dataCertificateKey}
				/>
			</FormControl>
			<FormControl mb='4' display='flex' gap='2'>
				<Button
					type='button'
					disabled={isLoading}
					variant='lightBrand'
					onClick={onSubmit}
				>
					Conectar banco inter
				</Button>
				{data?.gateway?.id === 2 && data?.gateway?.isActive === 1 ? (
					<Tag size='lg' variant='outline' colorScheme='green'>
						Conectado
					</Tag>
				) : (
					<Tag size='lg' variant='outline' colorScheme='red'>
						Desconectado
					</Tag>
				)}
			</FormControl>
		</form>
	)
}
