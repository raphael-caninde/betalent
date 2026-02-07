import { useForm } from 'react-hook-form'

import { usePageName } from '@/hooks'
import { DefaultAuth } from '@/layouts/Auth/Default'
import { ForgotPasswordModel } from '@/models'
import { ForgotPasswordSchema } from '@/schemas'
import { forgotPasswordService } from '@/services'
import {
	Box,
	Button,
	Flex,
	FormControl,
	FormLabel,
	Heading,
	Input,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'
import { yupResolver } from '@hookform/resolvers/yup'

export default function ForgotPassword() {
	const pageName = usePageName()

	const { execute: sendCode, isLoading } = forgotPasswordService.sendCode()

	const colors = {
		text: useColorModeValue('navy.700', 'white'),
		textSecondary: 'gray.400',
		brand: useColorModeValue('brand.500', 'white'),
		brandStars: useColorModeValue('brand.500', 'brand.400'),
	}

	const {
		handleSubmit,
		register,
		formState: { errors },
	} = useForm<ForgotPasswordModel.SendCode>({
		resolver: yupResolver(ForgotPasswordSchema.sendCode),
		mode: 'all',
	})

	const onSubmit = handleSubmit(sendCode)

	return (
		<DefaultAuth>
			<Flex
				maxW={{ base: '100%', md: 'max-content' }}
				w='100%'
				mx={{ base: 'auto', lg: '0px' }}
				me='auto'
				h='100%'
				alignItems='start'
				justifyContent='center'
				mb={{ base: '30px', md: '60px' }}
				px={{ base: '25px', md: '0px' }}
				mt={{ base: '40px', md: '14vh' }}
				flexDirection='column'
			>
				<Box me='auto'>
					<Heading color={colors.text} fontSize='36px' mb='10px'>
						{pageName}
					</Heading>
					<Text
						mb='36px'
						ms='4px'
						color={colors.textSecondary}
						fontWeight='400'
						fontSize='md'
					>
						Insira seu email e para receber um código.
					</Text>
				</Box>

				<form onSubmit={onSubmit}>
					<Flex
						zIndex='2'
						direction='column'
						w={{ base: '100%', md: '420px' }}
						maxW='100%'
						background='transparent'
						borderRadius='15px'
						mx={{ base: 'auto', lg: 'unset' }}
						me='auto'
						mb={{ base: '20px', md: 'auto' }}
					>
						<FormControl isInvalid={!!errors.email}>
							<FormLabel
								display='flex'
								ms='4px'
								fontSize='sm'
								fontWeight='500'
								color={colors.text}
								mb='8px'
							>
								Email<Text color={colors.brandStars}>*</Text>
							</FormLabel>
							<Input
								isRequired
								variant='auth'
								fontSize='sm'
								ms={{ base: '0px', md: '0px' }}
								type='email'
								placeholder='email@sofotos.com.br'
								mb='24px'
								fontWeight='500'
								size='lg'
								{...register('email')}
							/>
						</FormControl>

						<Button
							type='submit'
							fontSize='sm'
							variant='brand'
							fontWeight='500'
							w='100%'
							h='50'
							mb='24px'
							isLoading={isLoading}
						>
							Receber código
						</Button>
					</Flex>
				</form>
			</Flex>
		</DefaultAuth>
	)
}
