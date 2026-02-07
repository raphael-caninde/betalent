import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'

import { CustomCard } from '@/components/atoms'
import { S3_WATERMARK_URL } from '@/constants/appConfig'
import { watermarkRepository } from '@/repositories'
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

interface BannerProps extends CustomCardProps {
	imageSrc?: string
	vertical?: boolean
}

export default function ImageWaterMark({
	imageSrc,
	vertical = false,
	...rest
}: BannerProps) {
	const inputBgColor = useColorModeValue('secondaryGray.200', 'navy.900')
	const inputBorderColor = useColorModeValue('navy.900', 'secondaryGray.200')
	const textColorPrimary = useColorModeValue('secondaryGray.900', 'white')
	const textColorSecondary = 'gray.400'

	const [fileInput, setFileInput] = useState<Blob | null>(null)
	const [imagemBlob, setImagemBlob] = useState<string | null>(null)

	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const toast = useToast()

	const [sendWaterMark, { isLoading }] =
		watermarkRepository.useSendWaterMarkMutation()

	const onDrop = useCallback((acceptedFiles: Array<File>) => {
		if (acceptedFiles.length > 0) {
			// eslint-disable-next-line no-shadow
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

			body.set('orientation', vertical ? 'vertical' : 'horizontal')
			body.set('codeX', '1')
			body.set('codeY', '2')
			body.set('dateX', '3')
			body.set('dateY', '4')
			body.set('image', fileInput)

			try {
				await sendWaterMark({
					body,
					teamId: _user.team.id,
				})
				setImagemBlob(null)
				setFileInput(null)
				toast({
					title: `Marca d'água enviada.`,
					description: 'A imagem foi enviada com sucesso.',
					status: 'success',
					duration: 4500,
					isClosable: true,
				})
			} catch (error) {
				toast({
					title: `Erro ao enviar a Marca d'água.`,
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
				{`Marca d'água imagem ${vertical ? 'vertical' : 'horizontal'}`}
			</Text>
			<Text color={textColorSecondary} fontSize='sm' fontWeight='400'>
				{`${
					vertical ? 'Imagem 533x800 Vertical' : 'Imagem 800x533 Horizontal'
				}`}
			</Text>

			{(imagemBlob || imageSrc) && (
				<img
					src={
						imagemBlob || `${S3_WATERMARK_URL}${imageSrc}?${new Date()}` || ''
					}
					alt={`${vertical ? 'vertical' : 'horizontal'}`}
					style={
						vertical
							? { width: '100%', maxWidth: '533px', maxHeight: '800px' }
							: { width: '100%', maxWidth: '800px', maxHeight: '533px' }
					}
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
				<Button variant='brand' onClick={onSubmit} isLoading={isLoading}>
					Salvar
				</Button>
			</Flex>
		</CustomCard>
	)
}
