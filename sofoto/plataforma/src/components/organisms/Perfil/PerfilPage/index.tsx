'use client'

import { ChangeEvent, useEffect } from 'react'

import { Container, Input } from '@/components/atoms'

import * as S from './styles'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Controller, SubmitHandler, useForm } from 'react-hook-form'
import ProfileService from '@/services/profileService'
import AddressForm from './AddressForm'
import { ProfileSchema } from '@/schemas'
import { toast } from 'react-hot-toast'
import AuthService from '@/services/authService'
import { yupResolver } from '@hookform/resolvers/yup'

interface ProfileValues {
	name: string
	telephone: string
	email: string
	cpf: string
	instagram: string
	image?: File
}

export default function PerfilPage() {
	const [active, setActive] = useState('Perfil')
	const [emailValue, setEmailValue] = useState('')
	const [telephoneValue, setTelephoneValue] = useState<string | undefined>('')
	const [instagramValue, setInstagramValue] = useState<string | undefined>('')
	const [nameValue, setNameValue] = useState('')
	const [cpfValue, setCpfValue] = useState('')
	const [profilePicture, setProfilePicture] = useState<string | undefined>('')
	const [selectedImage, setSelectedImage] = useState<File | null>(null)

	const { data: session, update } = useSession()

	const typedSession = session?.user.user.response.token

	const {
		handleSubmit,
		setValue,
		formState: { errors },
	} = useForm<ProfileValues>({
		resolver: yupResolver(ProfileSchema.profile),
		mode: 'all',
	})

	const onSubmit: SubmitHandler<ProfileValues> = async ({
		name,
		telephone,
		cpf,
	}) => {
		const formData = new FormData()
		formData.append('name', name)
		formData.append('telephone', telephone)
		formData.append('email', emailValue)
		formData.append('cpf', cpf)
		formData.append('instagram', instagramValue || '')
		if (selectedImage) {
			formData.append('avatar', selectedImage)
		}

		const response = await ProfileService.profile(formData, typedSession)

		toast.success('Perfil Salvo!', {
			position: 'bottom-right',
		})
		if (response) {
			update()
			getProfile()
		}
	}

	const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		setSelectedImage(file || null)
	}

	const getProfile = async () => {
		if (typedSession) {
			const perfil = await AuthService.profile(typedSession)
			setEmailValue(perfil?.email)
			setNameValue(perfil?.name)
			setTelephoneValue(perfil?.telephone)
			setValue('name', perfil?.name)
			setValue('email', perfil?.email)
			setValue('telephone', perfil?.telephone || '')
			setProfilePicture(perfil?.profilePicture)
      setInstagramValue(perfil?.instagram)

			if (perfil?.cpf) {
				setCpfValue(perfil?.cpf)
				setValue('cpf', perfil?.cpf)
				setSelectedImage(null)
			}
		}
	}

	useEffect(() => {
		getProfile()
	}, [typedSession])

	return (
		<>
			<S.StyledSection>
				<S.StyledContainer>
					<S.Title small='true'>Meu perfil</S.Title>
					<S.WrapperPerfil>
						<S.HeaderButtons>
							<S.ButtonPerfil
								active={active === 'Perfil'}
								onClick={() => setActive('Perfil')}
							>
								Dados do perfil
							</S.ButtonPerfil>
							<S.ButtonAddress
								active={active === 'Address'}
								onClick={() => setActive('Address')}
							>
								Endereço
							</S.ButtonAddress>
						</S.HeaderButtons>
						<S.Divider />
						<S.PerfilBox>
							{active === 'Perfil' ? (
								<S.FormProfile onSubmit={handleSubmit(onSubmit)}>
									<S.StatusInfoBox>
										<S.InputWrapper>
											<S.Label>Nome completo</S.Label>
											<S.InputForm
												value={nameValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) => {
													setValue('name', e.currentTarget.value)
													setNameValue(e.currentTarget.value)
												}}
												id='name'
												type='name'
												placeholder={
													session ? session.user?.name ?? '' : 'nome'
												}
												error={errors.name}
											/>
										</S.InputWrapper>
										<S.InputWrapper>
											<S.Label>Email</S.Label>
											<S.InputForm
												value={emailValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) => {
													setEmailValue(e.currentTarget.value)
													setValue('email', e.currentTarget.value)
												}}
												id='email'
												type='email'
												placeholder={
													session ? session.user?.email ?? '' : 'email'
												}
												error={errors.email}
											/>
										</S.InputWrapper>
										<S.InputWrapper>
											<S.Label>CPF</S.Label>
											<Input
												value={cpfValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) => {
													setValue('cpf', e.currentTarget.value)
													setCpfValue(e.currentTarget.value)
												}}
												id='cpf'
												type='text'
												placeholder='000000000-00'
												error={errors.cpf}
											/>
										</S.InputWrapper>
										<S.InputWrapper>
											<S.Label>Telefone</S.Label>
											<Input
												value={telephoneValue}
												onChange={(e: ChangeEvent<HTMLInputElement>) => {
													setValue('telephone', e.currentTarget.value)
													setTelephoneValue(e.currentTarget.value)
												}}
												id='telephone'
												type='text'
												placeholder='(00) 00000-0000'
												error={errors.telephone}
											/>
										</S.InputWrapper>

                    <S.InputWrapper>
											<S.Label>Instagram</S.Label>
											<Input
												value={instagramValue}
                        onChange={(e) => {
                          if (e.currentTarget.value === '@') {
                            setValue('instagram', '')
                            setInstagramValue('')
                          } else {
                            const value = e.currentTarget.value.startsWith('@') ? e.currentTarget.value
                                : `@${e.currentTarget.value}`

                            setValue('instagram', value)
                            setInstagramValue(value)
                          }
                        }}
												id='instagram'
												type='text'
												placeholder='Ex: @username' 
												error={errors.instagram}
											/>
										</S.InputWrapper>

										{/* <S.InputWrapper>
											<S.Label>Que moto tenho</S.Label>
											<Input placeholder='Lorem Ipsum' />
										</S.InputWrapper> */}
										<S.ButtonWrapper>
											<S.ButtonDetails type='submit'>Salvar</S.ButtonDetails>
										</S.ButtonWrapper>
									</S.StatusInfoBox>
									<S.DividerVertical />
									<S.DividerMobile />
									<S.ImageAddBox>
										{selectedImage ? (
											<S.ImageProfile
												src={URL.createObjectURL(selectedImage)}
											/>
										) : profilePicture ? (
											<S.ImageProfile src={profilePicture} />
										) : (
											<S.Avatar
												name='avatar'
												title='avatar'
												width='100px'
												height='100px'
											/>
										)}

										<S.StyledInputImage
											onChange={handleImageChange}
											id='image'
											type='file'
											accept='image/jpeg, image/png'
										/>
										<S.ButtonAddImage htmlFor='image'>
											Adicionar Imagem
											<S.IconImageAdd
												name='camera-add'
												width='21'
												height='20'
											/>
										</S.ButtonAddImage>

										<p>Tamanho do arquivo máximo: 6MB</p>
										<p>Extensão do arquivo: JPG, PNG</p>
									</S.ImageAddBox>
								</S.FormProfile>
							) : (
								<>
									<AddressForm />
								</>
							)}
						</S.PerfilBox>
					</S.WrapperPerfil>
				</S.StyledContainer>
			</S.StyledSection>
		</>
	)
}
