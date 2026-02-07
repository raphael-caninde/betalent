'use client'

import { ChangeEvent, useEffect } from 'react'

import { Container, Input } from '@/components/atoms'

import * as S from './styles'
import { useState } from 'react'
import CheckboxComponent from '@/components/atoms/Checkbox'
import { useSession } from 'next-auth/react'
import { yupResolver } from '@hookform/resolvers/yup'
import { SubmitHandler, useForm } from 'react-hook-form'
import ProfileService from '@/services/profileService'
import { ProfileSchema } from '@/schemas'
import toast from 'react-hot-toast'

interface ProfileValues {
	cep: string
	address: string
	state: string
	city: string
	neighborhood: string
	number: string
	complement: string
	isChargeAddress: boolean
}

export default function AddressForm() {
	const [chargeAddress, setChargeAddress] = useState<boolean>(false)

	const { data: session } = useSession()

	const typedSession = session?.user.user.response.token

	const {
		handleSubmit,
		setValue,
		watch,
		formState: { errors },
	} = useForm<ProfileValues>({
		resolver: yupResolver(ProfileSchema.address),
		mode: 'all',
	})

	const {
		cep: cepValue,
		address: addressValue,
		number: numberValue,
		neighborhood: neighborhoodValue,
		complement: complementValue,
		city: cityValue,
		state: stateValue,
	} = watch()

	const onSubmitForm: SubmitHandler<ProfileValues> = async ({
		cep,
		address,
		state,
		city,
		neighborhood,
		number,
		complement,
	}) => {
		const formData = {
			cep,
			address,
			state,
			city,
			neighborhood,
			number,
			complement,
			...{ isChargeAddress: chargeAddress },
		}

		const response = await ProfileService.address(formData, typedSession)
		toast.success('Endereço Salvo!', {
			position: 'bottom-right',
		})
	}

	const getAddress = async () => {
		if (typedSession) {
			const { response: addressResponse } = await ProfileService.getAddress(
				typedSession
			)

			if (addressResponse) {
				setValue('address', addressResponse.address)
				setValue('cep', addressResponse.cep)
				setValue('number', addressResponse.number)
				setValue('neighborhood', addressResponse.neighborhood)
				setValue('complement', addressResponse.complement || '')
				setValue('city', addressResponse.city)
				setValue('state', addressResponse.state)
				setValue(
					'isChargeAddress',
					Boolean(Number(addressResponse.is_charge_address))
				)
				setChargeAddress(Boolean(Number(addressResponse.is_charge_address)))
			}
		}
	}

	useEffect(() => {
		setValue('isChargeAddress', chargeAddress)
	}, [chargeAddress])

	useEffect(() => {
		getAddress()
	}, [typedSession])

	return (
		<>
			<S.StatusAddressBox onSubmit={handleSubmit(onSubmitForm)}>
				<S.InputAddressWrapper>
					<S.Label>CEP</S.Label>
					<S.InputForm
						value={cepValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('cep', e.currentTarget.value)
						}
						id='cep'
						type='text'
						placeholder='00000-000'
						error={errors.cep}
					/>
				</S.InputAddressWrapper>
				<S.InputAddressWrapper>
					<S.Label>Endereço</S.Label>
					<S.InputForm
						value={addressValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('address', e.currentTarget.value)
						}
						id='address'
						type='text'
						placeholder='Digite seu endereço aqui'
						error={errors.address}
					/>
				</S.InputAddressWrapper>
				<S.InputAddressWrapper>
					<S.Label>Bairro</S.Label>
					<S.InputForm
						value={neighborhoodValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('neighborhood', e.currentTarget.value)
						}
						id='neighborhood'
						type='text'
						placeholder='Digite seu bairro aqui'
						error={errors.neighborhood}
					/>
				</S.InputAddressWrapper>

				<S.NumberInput>
					<S.Label>Número</S.Label>
					<S.InputForm
						value={numberValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('number', e.currentTarget.value)
						}
						id='number'
						type='text'
						placeholder='0000'
						error={errors.number}
					/>
				</S.NumberInput>

				<S.ComplementInput>
					<S.Label>Complemento</S.Label>
					<S.InputForm
						value={complementValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('complement', e.currentTarget.value)
						}
						id='complement'
						type='text'
						placeholder='Casa, apartamento etc...'
					/>
				</S.ComplementInput>
				<S.InputAddressWrapper>
					<S.Label>Cidade</S.Label>
					<S.InputForm
						value={cityValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('city', e.currentTarget.value)
						}
						id='city'
						type='text'
						placeholder='Cidade'
						error={errors.city}
					/>
				</S.InputAddressWrapper>

				<S.InputAddressWrapper>
					<S.Label>Estado</S.Label>
					<S.InputForm
						value={stateValue}
						onChange={(e: ChangeEvent<HTMLInputElement>) =>
							setValue('state', e.currentTarget.value)
						}
						id='state'
						type='text'
						placeholder='Estado'
						error={errors.state}
					/>
				</S.InputAddressWrapper>
				<S.WrapperCheckbox>
					<CheckboxComponent
						onCheck={setChargeAddress}
						checked={chargeAddress}
						label='Este endereço é o mesmo de cobrança'
					/>
				</S.WrapperCheckbox>

				<S.ButtonWrapper>
					<S.ButtonDetails type='submit'>Salvar</S.ButtonDetails>
				</S.ButtonWrapper>
			</S.StatusAddressBox>
		</>
	)
}
