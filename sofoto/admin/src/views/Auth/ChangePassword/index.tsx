import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { MdOutlineRemoveRedEye } from 'react-icons/md'
import { RiEyeCloseLine } from 'react-icons/ri'
import { useParams } from 'react-router-dom'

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
	FormErrorMessage,
	FormLabel,
	Heading,
	Icon,
	Input,
	InputGroup,
	InputRightElement,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'
import { yupResolver } from '@hookform/resolvers/yup'

export default function ChangePassword() {
	const { token } = useParams()

	const pageName = usePageName()

	const { execute: changePassword, isLoading } =
		forgotPasswordService.changePassword()

	const [showPassword, setShowPassword] = useState(false)
	const togglePassword = () => setShowPassword((current) => !current)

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
		setValue,
	} = useForm<ForgotPasswordModel.ChangePassword>({
		resolver: yupResolver(ForgotPasswordSchema.changePassword),
		mode: 'all',
	})

	const onSubmit = handleSubmit(changePassword)

	useEffect(() => {
		if (token) {
			setValue('token', token)
		}
	}, [setValue, token])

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
						Preencha os dados abaixo para alterar sua senha!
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
						<FormControl isInvalid={!!errors.token} isDisabled={!!token}>
							<FormLabel
								display='flex'
								ms='4px'
								fontSize='sm'
								fontWeight='500'
								color={colors.text}
								mb='8px'
							>
								Código<Text color={colors.brandStars}>*</Text>
							</FormLabel>
							<Input
								isRequired
								variant='auth'
								fontSize='sm'
								ms={{ base: '0px', md: '0px' }}
								type='text'
								placeholder='Código enviado ao email'
								mb='24px'
								fontWeight='500'
								size='lg'
								{...register('token')}
							/>
						</FormControl>

						<FormControl isInvalid={!!errors.password} mb='24px'>
							<FormLabel
								ms='4px'
								fontSize='sm'
								fontWeight='500'
								color={colors.text}
								display='flex'
							>
								Senha<Text color={colors.brandStars}>*</Text>
							</FormLabel>

							<InputGroup size='md'>
								<Input
									isRequired
									fontSize='sm'
									placeholder='Min. 8 caracteres'
									size='lg'
									type={showPassword ? 'text' : 'password'}
									variant='auth'
									{...register('password')}
								/>
								<InputRightElement display='flex' alignItems='center' mt='4px'>
									<Icon
										color={colors.textSecondary}
										_hover={{ cursor: 'pointer' }}
										as={showPassword ? RiEyeCloseLine : MdOutlineRemoveRedEye}
										onClick={togglePassword}
									/>
								</InputRightElement>
							</InputGroup>
							<FormErrorMessage>{errors.password?.message}</FormErrorMessage>
						</FormControl>

						<FormControl isInvalid={!!errors.passwordConfirmation} mb='24px'>
							<FormLabel
								ms='4px'
								fontSize='sm'
								fontWeight='500'
								color={colors.text}
								display='flex'
							>
								Confirmar senha<Text color={colors.brandStars}>*</Text>
							</FormLabel>

							<InputGroup size='md'>
								<Input
									isRequired
									fontSize='sm'
									placeholder='A mesma do campo acima'
									size='lg'
									type={showPassword ? 'text' : 'password'}
									variant='auth'
									{...register('passwordConfirmation')}
								/>
								<InputRightElement display='flex' alignItems='center' mt='4px'>
									<Icon
										color={colors.textSecondary}
										_hover={{ cursor: 'pointer' }}
										as={showPassword ? RiEyeCloseLine : MdOutlineRemoveRedEye}
										onClick={togglePassword}
									/>
								</InputRightElement>
							</InputGroup>
							<FormErrorMessage>
								{errors.passwordConfirmation?.message}
							</FormErrorMessage>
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
							Alterar senha
						</Button>
					</Flex>
				</form>
			</Flex>
		</DefaultAuth>
	)
}
