import React, { useEffect, useState } from 'react'
import { SubmitHandler, useForm } from 'react-hook-form'

import { successMessages } from '@/constants/feedbackMessages'
import { Button, Input, ModalBase, NumberInput } from '@components/atoms'
import { yupResolver } from '@hookform/resolvers/yup'
import useAddress from '@hooks/useAddress'
import { editAddresschema } from '@schemas/settings/index.schema'
import { dashboardAPI } from '@services/DashboardAPI'
import { modalCreators } from '@store/ducks/modal'
import { notificationCreators } from '@store/ducks/notification'
import { useAppDispatch, useAppSelector } from '@store/hooks'
import moment from 'moment'

type Inputs = {
	cep: string
	address: string
	number: string
	district: string
	city: string
	state: string
	street: string
	uf: string
}

export const EditAddress = () => {
	const dispatch = useAppDispatch()

	const [editInfo, { isLoading, isSuccess }] =
		dashboardAPI.useEditInfoMutation()

	const {
		modal: { modalName, modalInfo },
	} = useAppSelector((state) => state)

	const {
		register,
		reset,
		setValue,
		handleSubmit,
		formState: { errors },
	} = useForm<Inputs>({
		mode: 'onBlur',
		resolver: yupResolver(editAddresschema),
	})

	const onSubmit: SubmitHandler<Inputs> = (data) => {
		editInfo({
			name: modalInfo?.name,
			birthdate: moment.utc(modalInfo?.birthdate).format('YYYY-MM-DD'),
			whatsapp: modalInfo?.whatsapp,
			phone: modalInfo?.phone,
			cep: data?.cep,
			street: data?.address,
			number: data?.number,
			district: data?.district,
			city: data?.city,
			uf: data?.state,
		})
		dispatch(modalCreators.closeModal())
		reset()
	}

	useEffect(() => {
		if (isSuccess) {
			dispatch(notificationCreators.show(successMessages.updatedAddress))
		}
	}, [dispatch, isSuccess])

	const [cep, setCep] = useState('')
	const { address, sucess } = useAddress(cep)

	useEffect(() => {
		if (sucess) {
			setValue('state', address?.uf as string)
			setValue('city', address?.localidade as string)
			setValue('district', address?.bairro as string)
			setValue('address', address?.logradouro as string)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [sucess])

	useEffect(() => {
		if (modalInfo) {
			setValue('cep', modalInfo?.address?.cep)
			setValue('address', modalInfo?.address?.street)
			setValue('number', modalInfo?.address?.number)
			setValue('district', modalInfo?.address?.district)
			setValue('city', modalInfo?.address?.city)
			setValue('state', modalInfo?.address?.uf)
		}
	}, [modalInfo, setValue])

	return (
		<ModalBase title='Editar endereço' open={modalName === 'editAddress'}>
			<form
				onSubmit={handleSubmit(onSubmit)}
				style={{ width: '100%', marginTop: '32px' }}
			>
				<NumberInput
					placeholder='Cep'
					error={errors.cep?.message}
					{...register('cep')}
					css={{ marginBottom: '24px' }}
					onValueChange={(v) => {
						if (v.value.length === 8) {
							setCep(v.value)
						}
						setValue('cep', v.value)
					}}
					defaultValue={modalInfo?.address?.cep}
					format='#####-###'
				/>
				<Input
					placeholder='Endereço'
					error={errors.address?.message}
					{...register('address')}
					css={{ marginBottom: '34px' }}
				/>
				<Input
					placeholder='Nº'
					error={errors.number?.message}
					{...register('number')}
					css={{ marginBottom: '34px' }}
					type='number'
				/>
				<Input
					placeholder='Bairro'
					error={errors.district?.message}
					{...register('district')}
					css={{ marginBottom: '34px' }}
				/>
				<Input
					placeholder='Cidade'
					error={errors.city?.message}
					{...register('city')}
					css={{ marginBottom: '34px' }}
				/>
				<Input
					placeholder='Estado'
					error={errors.state?.message}
					{...register('state')}
					css={{ marginBottom: '34px' }}
				/>
				<div style={{ display: 'flex', gap: '26px', marginTop: '34px' }}>
					<Button loading={isLoading} disabled={isLoading}>
						Salvar
					</Button>
				</div>
			</form>
		</ModalBase>
	)
}
