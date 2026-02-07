import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'

import { CustomCard } from '@/components/atoms'
import { teamRepository } from '@/repositories'
import { useAppSelector } from '@/store/hooks'
import {
	Box,
	Button,
	Flex,
	FormControl,
	Text,
	useColorModeValue,
	useToast,
} from '@chakra-ui/react'

export default function TeamLogo({ ...rest }: CustomCardProps) {
	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')
	const textColorPrimary = useColorModeValue('secondaryGray.900', 'white')
	const textColorSecondary = 'gray.400'

	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const toast = useToast()

	const { data } = teamRepository.useShowLogoQuery({ id: _user.team.id })

	const [updatelogo, { isLoading }] = teamRepository.useUpdateLogoMutation()

	const [fileInput, setFileInput] = useState<Blob | null>(null)
	const [imagemBlob, setImagemBlob] = useState<string | null>(null)

	const onDrop = useCallback((acceptedFiles: Array<File>) => {
		if (acceptedFiles.length > 0) {
			setFileInput(acceptedFiles[0])
			const file = acceptedFiles[0]
			const reader = new FileReader()

			reader.onload = () => {
				if (typeof reader.result === 'string') {
					setImagemBlob(reader.result)
				}
			}
			reader.readAsDataURL(file)
		}
	}, [])

	const { getRootProps, getInputProps } = useDropzone({
		maxFiles: 1,
		accept: {
			'image/png': ['.png'],
		},
		onDrop,
	})

	const onSubmit = async () => {
		if (fileInput) {
			const body = new FormData()

			body.set('logo', fileInput)

			try {
				await updatelogo({ id: _user.team.id, body })
				setFileInput(null)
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
		}
	}

	return (
		<CustomCard mb={{ base: '0px', lg: '20px' }} alignItems='center' {...rest}>
			<Text color={textColorPrimary} fontWeight='bold' fontSize='3xl' mt='10px'>
				Logo do Time
			</Text>
			<Text color={textColorSecondary} fontSize='sm' fontWeight='400'>
				Imagem 234x116 Horizontal
			</Text>

			{(imagemBlob || data?.logo) && (
				<img
					src={imagemBlob || `${data?.logo}` || ''}
					alt='horizontal'
					crossOrigin='anonymous'
					style={{ width: '100%', maxWidth: '234px', maxHeight: '116px' }}
				/>
			)}

			<Flex
				mx='auto'
				w={{ base: '100%' }}
				alignItems='center'
				flexDirection='column'
			>
				<FormControl>
					<Box
						bg={inputBgColor}
						{...getRootProps({ className: 'dropzone' })}
						borderRadius='16px'
						py='60px'
						display='flex'
						alignItems='center'
						justifyContent='center'
						cursor='pointer'
						border='2px solid'
						borderColor={inputBorderColor}
						borderStyle='dashed'
						mb='6'
					>
						<input {...getInputProps()} />
						<p>Arraste a imagem ou clique aqui</p>
					</Box>
				</FormControl>
				<Button variant='brand' isLoading={isLoading} onClick={onSubmit}>
					Salvar
				</Button>
			</Flex>
		</CustomCard>
	)
}
