import { useEffect, useState } from 'react'
import useDrivePicker from 'react-google-drive-picker'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'

import { CustomCard, CustomSelect } from '@/components/atoms'
import { TeamModel } from '@/models'
import { teamRepository } from '@/repositories'
import UserSchema from '@/schemas/User'
import googleDriveService from '@/services/googleDriveService'
import mercadopagoService from '@/services/mercadopagoService'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
	Button,
	Divider,
	Flex,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	Link,
	Tag,
	Text,
	useColorModeValue,
	useToast,
} from '@chakra-ui/react'
import { yupResolver } from '@hookform/resolvers/yup'

import GatewayForm from './GatewayForm'

export default function AccessToken({ ...rest }: CustomCardProps) {
	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
		textColorPrimary: useColorModeValue('secondaryGray.900', 'white'),
	}

	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const [team, setTeam] = useState<Option<string | number>>()

	const teamListOptions = [{ value: 1, label: 'Mercado Pago' }]

	if (_user.team.id === 2) {
		teamListOptions.push({ value: 2, label: 'Banco Inter' })
	}

	const [openPicker] = useDrivePicker()
	const { data } = teamRepository.useShowQuery({ id: _user.team.id })
	const { execute } = mercadopagoService.getAuthorization()
	const [update, { isLoading }] = teamRepository.useUpdateMutation()
	const [searchParams] = useSearchParams()
	const { execute: setAccessToken } = mercadopagoService.setAccessToken()
	const { execute: connectGoogleDrive, isLoading: isConnectingGoogleDrive } =
		googleDriveService.connectGoogleDrive()
	const toast = useToast()
	const dispatch = useAppDispatch()

	const { getCredencials } = googleDriveService.credencialsGoogleDrive()

	const { execute: saveGoogleDriveFolders } =
		googleDriveService.saveGoogleDriveFolders()

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<TeamModel.UpdateInfos>({
		resolver: yupResolver(UserSchema.updateInfos),
		mode: 'all',
	})

	const handleOpenPicker = async () => {
		const credencials = await getCredencials()

		if (!credencials) return

		openPicker({
			clientId: credencials.clientId,
			developerKey: credencials.developerKey,
			token: credencials.token,
			viewId: 'FOLDERS',
			showUploadView: false,
			showUploadFolders: false,
			setSelectFolderEnabled: true,
			supportDrives: true,
			locale: 'pt-BR',
			setIncludeFolders: false,
			multiselect: false,
			callbackFunction: async (dataDrive) => {
				if (dataDrive.action !== 'cancel') {
					const rootFolderId = dataDrive.docs[0].id

					await saveGoogleDriveFolders(rootFolderId)

					dispatch(teamRepository.util.invalidateTags(['BannerImage', 'Logo']))
				}
			},
		})
	}

	const onSubmit = handleSubmit(async (payload) => {
		try {
			await update(payload)
			reset()
			toast({
				title: `Imagem do Banner enviada.`,
				description: 'A imagem foi enviada com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: `Erro ao enviar imagem do Banner.`,
				description:
					'Ocorreu um erro ao enviar a imagem. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	})

	useEffect(() => {
		if (data) {
			setValue('name', data.name || '')
			setValue('mainPhotographer', data.mainPhotographer || '')
			setValue('instagram', data.instagram || '')
			setValue('teamAddress', data.teamAddress || '')
			setValue('id', Number(user?.team.id))

			if (data.gateway) {
				setTeam({
					value: data.gateway.id,
					label: data.gateway.name,
				})
			}
		}
	}, [data, setValue, user?.team.id])

	useEffect(() => {
		if (searchParams.get('code')) {
			void setAccessToken({ code: searchParams.get('code')! })
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<CustomCard mb={{ base: '0px', lg: '20px' }} alignItems='center' {...rest}>
			<Text
				color={colors.textColorPrimary}
				fontWeight='bold'
				fontSize='3xl'
				mt='10px'
			>
				Informações
			</Text>

			<form onSubmit={onSubmit}>
				<FormControl isInvalid={!!errors.name} mb='4'>
					<FormLabel>Nome</FormLabel>
					<Input
						type='text'
						placeholder='Digite o Access token.'
						{...register('name')}
						style={{
							color: colors.textInput,
						}}
					/>
					<FormErrorMessage>{errors.name?.message}</FormErrorMessage>
				</FormControl>

				<FormControl isInvalid={!!errors.mainPhotographer} mb='4'>
					<FormLabel>Principal fotógrafo</FormLabel>
					<Input
						type='text'
						placeholder='Digite o nome do principal fotógrafo.'
						{...register('mainPhotographer')}
						style={{
							color: colors.textInput,
						}}
					/>
					<FormErrorMessage>
						{errors.mainPhotographer?.message}
					</FormErrorMessage>
				</FormControl>

				<FormControl isInvalid={!!errors.instagram} mb='4'>
					<FormLabel>Instagram</FormLabel>
					<Input
						type='text'
						placeholder='Digite @ do seu Instagram'
						{...register('instagram')}
						style={{
							color: colors.textInput,
						}}
					/>
					<FormErrorMessage>{errors.instagram?.message}</FormErrorMessage>
				</FormControl>

				<FormControl isInvalid={!!errors.teamAddress} mb='4'>
					<FormLabel>Endereço</FormLabel>
					<Input
						type='text'
						placeholder='Digite o Endereço.'
						{...register('teamAddress')}
						style={{
							color: colors.textInput,
						}}
					/>
					<FormErrorMessage>{errors.teamAddress?.message}</FormErrorMessage>
				</FormControl>
				<Button
					variant='brand'
					type='submit'
					disabled={isLoading}
					isLoading={isLoading}
				>
					Salvar
				</Button>

				<Divider my='8' />

				<Flex direction='column' gap='4' alignItems='flex-start' width='100%'>
					<Text color={colors.textColorPrimary} fontWeight='bold' fontSize='xl'>
						Login Google
					</Text>
					<Text fontSize='sm' color={colors.textInputPlaceholder}>
						Conecte sua conta do Google Drive para fazer upload de imagens
					</Text>
					<Button
						type='button'
						variant='lightBrand'
						onClick={connectGoogleDrive}
						isLoading={isConnectingGoogleDrive}
						loadingText='Conectando'
					>
						{data?.googleDrive.isConnected ? (
							'Google Drive conectado'
						) : (
							<Text color='red.500'>Conectar Google Drive</Text>
						)}
					</Button>
				</Flex>

				{data?.googleDrive.isConnected && (
					<Flex
						direction='column'
						gap='4'
						alignItems='flex-start'
						width='100%'
						marginTop='20px'
					>
						<Text
							color={colors.textColorPrimary}
							fontWeight='bold'
							fontSize='xl'
						>
							Selecionar pasta raiz
						</Text>
						<Text fontSize='sm' color={colors.textInputPlaceholder}>
							Selecione a pasta raiz do Google Drive para buscar as imagens
						</Text>
						<Button
							type='button'
							variant='lightBrand'
							onClick={handleOpenPicker}
							isLoading={isConnectingGoogleDrive}
							loadingText='Conectando'
						>
							Selecionar pasta
						</Button>

						{data.googleDrive.rootFolderId && (
							<Text
								color={colors.textInputPlaceholder}
								fontWeight='bold'
								fontSize='sm'
							>
								Pasta selecionada:{' '}
								<Link
									href={`https://drive.google.com/drive/folders/${data.googleDrive.rootFolderId}`}
									cursor='pointer'
									pointerEvents='auto'
									fontSize='sm'
									fontWeight='400'
									target='_blank'
								>
									{data.googleDrive.rootFolderId}
								</Link>
							</Text>
						)}
					</Flex>
				)}

				<Divider my='8' />

				<Flex
					direction='column'
					gap='12px'
					mr='auto'
					maxWidth='300px'
					mb='4'
					mt='8'
				>
					<FormLabel>Gateway de pagamento</FormLabel>
					<CustomSelect
						placeholder='Selecione gateway'
						variant='filled'
						value={team}
						onChange={(newValue) => {
							setTeam(newValue as Option<string>)
						}}
						options={teamListOptions}
					/>
				</Flex>
				{team?.label === 'Mercado Pago' && (
					<FormControl mb='4' mt='4' display='flex' gap='2'>
						<Button type='button' variant='lightBrand' onClick={execute}>
							Conectar mercado pago
						</Button>
						{data?.gateway?.id === 1 && data?.gateway?.isActive === 1 ? (
							<Tag size='lg' variant='outline' colorScheme='green'>
								Conectado
							</Tag>
						) : (
							<Tag size='lg' variant='outline' colorScheme='red'>
								Desconectado
							</Tag>
						)}
					</FormControl>
				)}
			</form>
			{_user && _user.team.id === 2 && team && team.label === 'Banco Inter' && (
				<>
					<GatewayForm />
				</>
			)}
		</CustomCard>
	)
}
