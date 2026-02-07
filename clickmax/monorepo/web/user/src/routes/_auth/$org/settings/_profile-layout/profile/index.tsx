import type { UpdateUserBody } from '@clickmax/temis-sdk'
import { Button, Input, Label, SectionBox, Spinner, ToggleVisibilityButton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ZodError } from 'zod'
import Icons from '@/components/atoms/icons'
import AvatarSelector from '@/components/organisms/profile/data/avatar-selector'
import { FormKeys } from '@/constants/form-keys'
import useCepInfo from '@/hook/use-cep-info'
import AuthSchema from '@/schemas/auth'
import UserSchema from '@/schemas/user'
import { useBuyerPurchasesQuery } from '@/services/payments/use-payment-query'
import {
  useUpdatePasswordMutation,
  useUpdateProfileMutation,
} from '@/services/user/use-user-mutations'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openDeleteAccountInfoModal } from '@/store/modals/open-modals'
import { createDate } from '@/utils/createDate'

export const Route = createFileRoute('/_auth/$org/settings/_profile-layout/profile/')({
  component: Profile,
})

const shapeChecks = AuthSchema.password?._def.schema.shape?.password._def.checks

function Profile() {
  const { t: translations } = useTranslation()
  const t = translations('Profile', { returnObjects: true })
  const t2 = translations('SchemaErrors', { returnObjects: true })
  const tPassword = translations('Profile.ChangePassword', {
    returnObjects: true,
  })
  const tPersonalData = translations('Profile.PersonalData', {
    returnObjects: true,
  })
  const tPlaceholder = translations('Profile.PersonalData.Placeholder', {
    returnObjects: true,
  })

  const navigation = useNavigate()
  const { getCepInfo } = useCepInfo()

  const { data: user, isPending: isPendingUser } = useUserQuery()
  const { data: buyerPurchases } = useBuyerPurchasesQuery()

  const {
    mutate: updateProfile,
    isPending: isPendingUpdateProfile,
    isSuccess: isSuccessUpdateProfile,
  } = useUpdateProfileMutation()
  const {
    mutate: updatePassword,
    isPending: isPendingUpdatePassword,
    isSuccess: isSuccessUpdatePassword,
  } = useUpdatePasswordMutation()

  const [isEdited, setIsEdited] = useState(false)
  const [isPasswordEdited, setIsPasswordEdited] = useState(false)
  const [oldPassword, setOldPassword] = useState('')
  const [password, setPassword] = useState('')
  const [hideOldPassword, setHideOldPassword] = useState(true)
  const [hidePassword, setHidePassword] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [birthDateValue, setBirthDateValue] = useState('')
  const [zipCodeValue, setZipCodeValue] = useState('')
  const [cpfValue, setCpfValue] = useState('')
  const [phoneValue, setPhoneValue] = useState('')

  const {
    register,
    setValue,
    formState: { errors: profileErrors },
    handleSubmit,
    watch,
  } = useForm({
    resolver: zodResolver(UserSchema.profile),
    mode: 'all',
  })

  const passwordChange = () => {
    updatePassword({
      oldPassword,
      password,
    })
  }

  const onSubmitProfile = handleSubmit((data) => {
    const dataResolver = {
      ...data,
      phone: data.phone.replace(/[\s-]/g, ''),
    }
    if (user?.profile.id) {
      updateProfile(dataResolver as UpdateUserBody)
    }
  })

  const onSubmit = () => {
    void onSubmitProfile()
  }

  const onSubmitPassword = () => {
    if (errors.length === 0 && oldPassword.trim().length > 7 && password.trim().length > 7) {
      passwordChange()
      return
    }
  }

  const realTimeValidation = shapeChecks.map((constraint) => {
    const errorMessage = constraint.message

    if (errorMessage) {
      const isInvalid = errors?.includes(errorMessage)
      return (
        <li
          key={constraint.kind}
          className="flex min-w-max flex-1 items-center text-harder text-xs"
        >
          <Icons.CheckCircleFilled
            width={20}
            height={20}
            className={cn('mr-2 min-w-[20px]', isInvalid ? 'fill-[#E8EBF1]' : 'fill-[#78C95F]')}
          />
          {t2[errorMessage as keyof typeof t2]}{' '}
        </li>
      )
    }

    return
  })

  const handleZipCodeChange = async (e: { target: { value: string } }) => {
    const value = e.target.value
    setValue('zipCode', value.replace(/\D/g, '').replace(/-/g, ''))
    setZipCodeValue(value)
    const data = await getCepInfo(value)
    if (data) {
      setValue('street', data.logradouro)
      setValue('neighborhood', data.bairro)
      setValue('city', data.localidade)
      setValue('state', data.uf)
      setIsEdited(true)
    }
  }

  useEffect(() => {
    if (user) {
      if (user?.profile.birthDate) {
        const date = new Date(user.profile.birthDate)
        date.setHours(date.getHours() + 3)
        setBirthDateValue(format(date, 'dd/MM/yyyy'))
      }

      if (user?.profile.phone) {
        setPhoneValue(user?.profile.phone.replace(/\D/g, ''))
      }
      setCpfValue(user?.profile.cpf || '')
      setZipCodeValue(user?.profile.zipCode || '')
      setValue('phone', user?.profile.phone || '')
      setValue('cpf', user?.profile.cpf || '')
      setValue('zipCode', user?.profile.zipCode || '')
      setValue('name', `${user?.profile.firstName} ${user?.profile.lastName}`)
      setValue('email', user.profile.email)
      setValue('country', user.profile.country || '')
      setValue('state', user.profile.state || '')
      setValue('city', user.profile.city || '')
      setValue('street', user.profile.street || '')
      setValue('number', user.profile.number || '')
      setValue('birthDate', user.profile.birthDate ? new Date(user.profile.birthDate) : new Date())
      setValue('complement', user.profile.complement || '')
      setValue('neighborhood', user.profile.neighborhood || '')
    }
  }, [user])

  useEffect(() => {
    if (isSuccessUpdatePassword) {
      appToast.success({
        title: tPassword.Toast.PasswordChange.description,
        description: tPassword.Toast.PasswordChange.description,
      })
    }

    if (isSuccessUpdateProfile) {
      appToast.success({
        title: tPersonalData.Toast.title,
        description: tPersonalData.Toast.description,
      })
    }
  }, [isSuccessUpdatePassword, isSuccessUpdateProfile])

  useEffect(() => {
    const validate = () => {
      try {
        if (oldPassword.trim().length < 1) {
          setErrors([])
          return
        }
        AuthSchema.password.parse({
          oldPassword,
          password,
        })
        setErrors([])
      } catch (err) {
        const zorError = err as ZodError
        const errs = zorError.errors || []
        const errMap = errs?.map((e) => e.message)
        if (errMap.length === 1) {
          setErrors([])
        } else {
          setErrors(errMap)
        }
      }
    }
    validate()
  }, [password, oldPassword])

  const phoneNumbers = watch('phone')
  const typePhoneNumbers = phoneNumbers?.replace(/\D/g, '').length <= 12

  if (isPendingUser || !user) {
    return <Spinner />
  }

  return (
    <>
      <form
        id={FormKeys.UPDATE_PASSWORD}
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmitPassword()
        }}
        className="mb-5 flex flex-col gap-8"
      >
        <SectionBox.Assembled title={tPassword.title} subtitle={tPassword.subtitle}>
          <div className="flex w-full flex-wrap justify-between gap-8">
            <div className="flex w-full max-w-[350px] flex-col gap-4 lg:max-w-full">
              <div className="flex w-full flex-wrap gap-4">
                <Label required htmlFor="currentPassword">
                  {tPassword.currentPassword}
                </Label>
                <Input.AdornmentWrapper
                  rightAdornment={
                    <Input.Adornment className="border-none bg-transparent py-3">
                      {
                        <ToggleVisibilityButton
                          visible={hideOldPassword}
                          onToggleVisibility={setHideOldPassword}
                        />
                      }
                    </Input.Adornment>
                  }
                  className={cn('cm-input-password w-full')}
                >
                  <Input.Field
                    onChange={(event) => {
                      setOldPassword(event.target.value)
                      setValue('oldPassword', event.target.value)
                    }}
                    name="oldPassword"
                    colorScheme="primary"
                    size="medium"
                    type={hideOldPassword ? 'password' : 'text'}
                    className="border-none bg-transparent ring-0"
                  />
                </Input.AdornmentWrapper>
              </div>
              <div className="relative flex w-full flex-wrap gap-4">
                <Label htmlFor="password">{tPassword.newPassword}</Label>
                <Input.AdornmentWrapper
                  rightAdornment={
                    <Input.Adornment className="border-none bg-transparent py-3">
                      {
                        <ToggleVisibilityButton
                          visible={hidePassword}
                          onToggleVisibility={setHidePassword}
                        />
                      }
                    </Input.Adornment>
                  }
                  className={cn('cm-input-password w-full')}
                >
                  <Input.Field
                    name="password"
                    colorScheme="primary"
                    size="medium"
                    type={hidePassword ? 'password' : 'text'}
                    className="border-none bg-transparent ring-0"
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setValue('password', event.target.value)
                      if (oldPassword) {
                        setIsPasswordEdited(true)
                      }
                    }}
                  />
                </Input.AdornmentWrapper>
              </div>
            </div>
            <div className="flex w-full max-w-[600px] flex-col gap-4">
              <p className="font-medium text-harder text-sm leading-[21px]">
                {tPassword.characters}
              </p>
              <div className="flex flex-col gap-2 text-sm">{realTimeValidation}</div>
            </div>
          </div>
        </SectionBox.Assembled>
      </form>

      <div className="mb-8 flex justify-end">
        <Button
          form={FormKeys.UPDATE_PASSWORD}
          type="submit"
          isLoading={isPendingUpdatePassword}
          disabled={!isPasswordEdited || isPendingUpdatePassword || errors.length > 0}
          className="flex h-12 min-w-[164px] justify-center font-semibold text-sm"
        >
          {t.changePassword}
        </Button>
      </div>

      <form
        id={FormKeys.PROFILE}
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit()
        }}
        className="flex flex-col gap-8"
      >
        <SectionBox.Assembled title={tPersonalData.title} subtitle={tPersonalData.subtitle}>
          <AvatarSelector userId={user?.profile.id!} defaultAvatar={user.profile.imageUrl!} />
          <div className="mt-12 flex w-full flex-col gap-12">
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label required htmlFor="name">
                  {tPersonalData.name}
                </Label>
                <Input.Field
                  error={'name' in profileErrors}
                  type="text"
                  size="medium"
                  {...register('name', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label required htmlFor="email">
                  {tPersonalData.email}
                </Label>
                <Input.Field
                  type="email"
                  disabled={!!user.profile.email}
                  error={'email' in profileErrors}
                  className={cn(user.profile.email && 'cm-input-disabled')}
                  size="medium"
                  {...register('email', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label required htmlFor="phone">
                  {tPersonalData.phone}
                </Label>
                <Input.Pattern
                  name="phone"
                  type="text"
                  error={'phone' in profileErrors}
                  placeholder="00 00 00000-0000"
                  format={typePhoneNumbers ? '## ## ####-#####' : '## ## #####-#####'}
                  size="medium"
                  value={phoneValue}
                  onChange={(event) => {
                    setValue('phone', event.target.value)
                    setPhoneValue(event.target.value)
                    setIsEdited(true)
                  }}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="cpf">{tPersonalData.cpf}</Label>
                <Input.Pattern
                  name="cpf"
                  type="text"
                  error={'cpf' in profileErrors}
                  placeholder="000.000.000-00"
                  format="###.###.###-##"
                  size="medium"
                  disabled={!!user.profile.cpf}
                  value={cpfValue}
                  onChange={(event) => {
                    setValue('cpf', event.target.value)
                    setCpfValue(event.target.value)
                    setIsEdited(true)
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="birthDate">{tPersonalData.birthDate}</Label>
                <Input.Pattern
                  type="text"
                  placeholder="dd/mm/aaaa"
                  error={'birthDate' in profileErrors}
                  format="##/##/####"
                  size="medium"
                  value={birthDateValue}
                  onChange={(event) => {
                    setValue('birthDate', createDate(event.target.value))
                    setBirthDateValue(event.target.value)
                    setIsEdited(true)
                  }}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="zipCode">{tPersonalData.zip_code}</Label>
                <Input.Pattern
                  name="zipCode"
                  type="text"
                  placeholder="00000-000"
                  format="#####-###"
                  size="medium"
                  value={zipCodeValue}
                  onChange={handleZipCodeChange}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="country">{tPersonalData.country}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.country}
                  size="medium"
                  {...register('country', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="state">{tPersonalData.state}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.state}
                  size="medium"
                  {...register('state', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="city">{tPersonalData.city}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.city}
                  size="medium"
                  {...register('city', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="street">{tPersonalData.street}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.street}
                  size="medium"
                  {...register('street', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="number">{tPersonalData.number}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.number}
                  size="medium"
                  {...register('number', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="neighborhood">{tPersonalData.neighborhood}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.neighborhood}
                  size="medium"
                  {...register('neighborhood', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
              <div className="flex w-full flex-wrap gap-4">
                <Label htmlFor="complement">{tPersonalData.complement}</Label>
                <Input.Field
                  type="text"
                  placeholder={tPlaceholder.complement}
                  size="medium"
                  {...register('complement', {
                    onChange: () => setIsEdited(true),
                  })}
                />
              </div>
            </div>
          </div>
        </SectionBox.Assembled>
      </form>

      <div className="mt-5 flex justify-end">
        <Button
          form={FormKeys.PROFILE}
          type="submit"
          isLoading={isPendingUpdateProfile}
          disabled={!isEdited || isPendingUpdateProfile || Object.keys(profileErrors).length > 0}
          className="flex h-12 min-w-[164px] justify-center font-semibold text-sm"
        >
          {t.save}
        </Button>
      </div>

      {!!buyerPurchases?.plans && (
        <div className="m-auto mt-5 flex w-full items-center justify-center rounded-2xl bg-gray-100 px-14 py-9">
          <Button
            type="button"
            variant="outlined"
            onClick={() => {
              if (!user?.access?.features?.ticto_code) {
                void openDeleteAccountInfoModal()
              } else {
                void navigation({
                  to: 'https://dash.ticto.com.br/subscription-verification',
                })
              }
            }}
            className="h-[40px] max-h-[40px] w-[166px] min-w-[166px] bg-transparent text-red-800"
          >
            {t.delete}
          </Button>
        </div>
      )}
    </>
  )
}
