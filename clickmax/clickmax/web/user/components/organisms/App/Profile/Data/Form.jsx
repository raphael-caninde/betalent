'use client'

import { useForm } from 'react-hook-form'
import { useTranslations, useFormatter } from 'next-intl'
import AvatarSelector from './AvatarSelector'
import { useEffect, useState } from 'react'
import {
  SectionBox,
  Button,
  Input,
  Label,
  ToggleVisibilityButton,
  ErrorField,
} from '@clickmax/ui'
import { FormKeys, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { userActions, userStore } from '@/store/ducks/user'
import { cn } from '@/utils/classnames'
import { useCepInfo, useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserSchema } from '@/schemas'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { createDate } from '@/utils/createDate'
import { modalActions } from '@/store/ducks/modal'
import ModalInfo from '../DeleteAccountModal/modalInfo'
import DeleteAccountModal from '../DeleteAccountModal'
import ModalWaller from '../DeleteAccountModal/modalWallet'
import { useRouter } from 'next/navigation'

export default function Form () {
  const tPersonalData = useTranslations('Profile.PersonalData')
  const tPlaceholder = useTranslations('Profile.PersonalData.Placeholder')
  const tPassword = useTranslations('Profile.ChangePassword')
  const tPasswordError = useTranslations('SchemaErrors')
  const t = useTranslations('Profile')
  const { getCepInfo } = useCepInfo()

  const router = useRouter()

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState([])
  const [passwordErrors, setPasswordErrors] = useState([])
  const isValidToChange = !errors.length

  const [hidePassword, setHidePassword] = useState(true)
  const [hideConfirmPassword, setHideConfirmPassword] = useState(true)
  const [birthDateValue, setBirthDateValue] = useState()
  const [zipCodeValue, setZipCodeValue] = useState()
  const [cpfValue, setCpfValue] = useState()
  const [phoneValue, setPhoneValue] = useState()

  const {
    edit,
    changePassword: { error: apiError },
  } = useSnapshot(userStore)

  const {
    access,
    user: {
      profile,
      loadingUpdateProfile: { success },
    },
    seller: {
      showBuyerPurchases: { data },
    },
  } = useSnapshot(globalStore)

  const getProfile = async () => {
    await globalActions.user.getProfile()
  }

  useEffect(() => {
    getProfile()
  }, [success])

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

  useEffect(() => {
    setCurrentPassword(watch('currentPassword'))
  }, [success])

  const phoneNumbers = watch('phone')
  const typePhoneNumbers = phoneNumbers?.replace(/\D/g, '').length <= 12

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const passwordChange = async () => {
    triggerGTagEvent('click', {
      event_label: 'CTA de redefinir a senha',
      event_category: 'profile',
    })
    const { success, error } = await userActions.changePassword({
      oldPassword: currentPassword,
      password,
    })

    if (!success) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }

    if (success) {
      globalActions.toast.open({
        title: tPassword('Toast.PasswordChange.title'),
        description: tPassword('Toast.PasswordChange.description'),
        type: 'success',
      })
    }
    globalActions.user.setEdited(false)
  }

  const onSubmitProfile = handleSubmit(async (data) => {
    const { isSuccess, error } = await userActions.updateProfile(
      profile.userId,
      data
    )
    if (isSuccess) {
      globalActions.toast.open({
        title: tPersonalData('Toast.title'),
        description: tPersonalData('Toast.description'),
        type: 'success',
      })
    }
    if (error) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
    globalActions.user.setProfileEdited(false)
  })

  const onSubmit = async () => {
    if (edit.profile) {
      await onSubmitProfile()
    }

    if (password && !isValidToChange) {
      setPasswordErrors(tPasswordError(errors[0]))
    }

    if (password && isValidToChange) {
      await passwordChange()
    }
  }

  const shapeChecks =
    UserSchema.resetPassword?._def.schema.shape?.password._def.checks

  const realTimeValidation = shapeChecks.map((constraint) => {
    const errorMessage = constraint.message
    const isInvalid = errors?.includes(errorMessage)

    return (
      <>
        <span className={cn('font-bold', { 'line-through': !isInvalid })}>
          {tPassword(errorMessage)}
        </span>{' '}
      </>
    )
  })

  useEffect(() => {
    const validate = () => {
      try {
        UserSchema.resetPassword.parse({
          currentPassword,
          password,
        })
        setErrors([])
      } catch (err) {
        const errors = err.errors || []
        setErrors(errors?.map(e => e.message))
      }
    }
    validate()
  }, [currentPassword, password])

  useEffect(() => {
    if (profile) {
      if (profile.birthDate) {
        const birthDate = new Date(profile.birthDate)
        birthDate.setHours(birthDate.getHours() + 3)

        setValue('birthDate', birthDate)
        setBirthDateValue(
          formatter.dateTime(birthDate, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          })
        )
      }

      if (profile?.phone) {
        setPhoneValue(profile?.phone.replace(/\D/g, ''))
      }
      setCpfValue(profile.cpf)
      setZipCodeValue(profile.zipCode)
      setValue('phone', phoneValue || '')
      setValue('cpf', cpfValue || '')
      setValue('zipCode', zipCodeValue || '')

      setValue('name', `${profile?.firstName} ${profile?.lastName}`)
      setValue('email', profile.email)
      setValue('country', profile.country || '')
      setValue('state', profile.state || '')
      setValue('city', profile.city || '')
      setValue('street', profile.street || '')
      setValue('number', profile.number || '')
      setValue('complement', profile.complement || '')
      setValue('neighborhood', profile.neighborhood || '')
    }
  }, [profile])

  return (
    <>
      <div className="flex justify-end pb-6 pr-6">
        <Button
          form={FormKeys.PROFILE}
          type="submit"
          disabled={!edit.edited && !edit.profile}
          className="h-12 min-w-[288px] text-sm font-semibold"
        >
          {t('save')}
        </Button>
      </div>
      <form
        id={FormKeys.PROFILE}
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
        className="flex flex-col gap-8"
      >
        <SectionBox.Assembled
          title={tPassword('title')}
          subtitle={tPassword('subtitle')}
        >
          <div className="w-full max-w-[705px] flex flex-col gap-12 h-full">
            <div className="w-full flex flex-wrap gap-4">
              <Label required htmlFor="currentPassword">
                {tPassword('currentPassword')}
              </Label>
              <Input.AdornmentWrapper
                rightAdornment={
                  <Input.Adornment className="border-none bg-transparent py-3">
                    {
                      <ToggleVisibilityButton
                        visible={hidePassword}
                        onToggleVisibility={setHidePassword}
                        type="button"
                      />
                    }
                  </Input.Adornment>
                }
                className={cn('cm-input-password w-full')}
              >
                <Input.Field
                  onChange={(event) => {
                    globalActions.user.setEdited()
                    setCurrentPassword(event.target.value)
                    setValue('currentPassword', event.target.value)
                  }}
                  name="currentPassword"
                  colorScheme="primary"
                  size="medium"
                  type={hidePassword ? 'password' : 'text'}
                  className="border-none bg-transparent ring-0"
                />
              </Input.AdornmentWrapper>
            </div>
            <div className="w-full flex flex-wrap gap-4 relative">
              <Label htmlFor="password">{tPassword('newPassword')}</Label>
              <Input.AdornmentWrapper
                error={apiError?.code || passwordErrors}
                rightAdornment={
                  <Input.Adornment className="border-none bg-transparent py-3">
                    {
                      <ToggleVisibilityButton
                        visible={hideConfirmPassword}
                        onToggleVisibility={setHideConfirmPassword}
                        type="button"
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
                  type={hideConfirmPassword ? 'password' : 'text'}
                  className="border-none bg-transparent ring-0"
                  onChange={(event) => {
                    globalActions.user.setEdited()
                    setPassword(event.target.value)
                    setValue('password', event.target.value)
                    setPasswordErrors('')
                  }}
                />
              </Input.AdornmentWrapper>
              {(apiError || passwordErrors) && (
                <ErrorField className="absolute top-[95px]">
                  {apiError && tPasswordError(apiError?.code)} {passwordErrors}
                </ErrorField>
              )}
            </div>
            <p className="text-gray-500 font-medium text-sm leading-[21px] max-w-[532px]">
              {tPassword('characters')} {realTimeValidation}
            </p>
          </div>
        </SectionBox.Assembled>
        <SectionBox.Assembled
          title={tPersonalData('title')}
          subtitle={tPersonalData('subtitle')}
        >
          <AvatarSelector
            userId={profile?.userId}
            defaultAvatar={profile?.imageUrl}
          />
          <div className="w-full max-w-[705px] flex flex-col gap-12 mt-12">
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label required htmlFor="name">
                  {tPersonalData('name')}
                </Label>
                <Input.Field
                  name="name"
                  error={'name' in profileErrors}
                  type="text"
                  size="medium"
                  {...register('name')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label required htmlFor="email">
                  {tPersonalData('email')}
                </Label>
                <Input.Field
                  name="email"
                  type="email"
                  error={'email' in profileErrors}
                  size="medium"
                  {...register('email')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label required htmlFor="phone">
                  {tPersonalData('phone')}
                </Label>
                <Input.Pattern
                  name="phone"
                  type="text"
                  error={'phone' in profileErrors}
                  placeholder="00 00 00000-0000"
                  format={
                    typePhoneNumbers ? '## ## ####-#####' : '## ## #####-#####'
                  }
                  size="medium"
                  value={phoneValue}
                  onChange={(event) => {
                    globalActions.user.setProfileEdited()
                    setValue('phone', event.target.value)
                    setPhoneValue(event.target.value)
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label required htmlFor="cpf">
                  {tPersonalData('cpf')}
                </Label>
                <Input.Pattern
                  name="cpf"
                  type="text"
                  error={'cpf' in profileErrors}
                  placeholder="000.000.000-00"
                  format="###.###.###-##"
                  size="medium"
                  value={cpfValue}
                  onChange={(event) => {
                    globalActions.user.setProfileEdited()
                    setValue('cpf', event.target.value)
                    setCpfValue(event.target.value)
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="birthDate">{tPersonalData('birthDate')}</Label>
                <Input.Pattern
                  name="birthDate"
                  type="text"
                  placeholder="dd/mm/aaaa"
                  format="##/##/####"
                  size="medium"
                  value={birthDateValue}
                  onChange={(event) => {
                    globalActions.user.setProfileEdited()
                    setValue('birthDate', createDate(event.target.value))
                    setBirthDateValue(event.target.value)
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="zipCode">{tPersonalData('zip_code')}</Label>
                <Input.Pattern
                  name="zipCode"
                  type="text"
                  placeholder="00000-000"
                  format="#####-###"
                  size="medium"
                  value={zipCodeValue}
                  onChange={async (e) => {
                    globalActions.user.setProfileEdited()
                    setValue(
                      'zipCode',
                      e.target.value?.replace(/\D/g, '').replace(/-/g, '')
                    )
                    setZipCodeValue(e.target.value)
                    const data = await getCepInfo(e.target.value)
                    if (data) {
                      setValue('street', data.logradouro)
                      setValue('neighborhood', data.bairro)
                      setValue('city', data.localidade)
                      setValue('state', data.uf)
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="country">{tPersonalData('country')}</Label>
                <Input.Field
                  name="country"
                  type="text"
                  placeholder={tPlaceholder('country')}
                  size="medium"
                  {...register('country')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="state">{tPersonalData('state')}</Label>
                <Input.Field
                  name="state"
                  type="text"
                  placeholder={tPlaceholder('state')}
                  size="medium"
                  {...register('state')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="city">{tPersonalData('city')}</Label>
                <Input.Field
                  name="city"
                  type="text"
                  placeholder={tPlaceholder('city')}
                  size="medium"
                  {...register('city')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="street">{tPersonalData('street')}</Label>
                <Input.Field
                  name="street"
                  type="text"
                  placeholder={tPlaceholder('street')}
                  size="medium"
                  {...register('street')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="number">{tPersonalData('number')}</Label>
                <Input.Field
                  name="number"
                  type="text"
                  placeholder={tPlaceholder('number')}
                  size="medium"
                  {...register('number')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
            </div>
            <div className="flex flex-nowrap gap-6">
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="neighborhood">
                  {tPersonalData('neighborhood')}
                </Label>
                <Input.Field
                  name="neighborhood"
                  type="text"
                  placeholder={tPlaceholder('neighborhood')}
                  size="medium"
                  {...register('neighborhood')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label htmlFor="complement">
                  {tPersonalData('complement')}
                </Label>
                <Input.Field
                  name="complement"
                  type="text"
                  placeholder={tPlaceholder('complement')}
                  size="medium"
                  {...register('complement')}
                  onChange={() => {
                    globalActions.user.setProfileEdited()
                  }}
                />
              </div>
            </div>
          </div>
        </SectionBox.Assembled>
      </form>

      <div className="flex justify-end py-6 pr-6">
        <Button
          form={FormKeys.PROFILE}
          type="submit"
          disabled={!edit.edited && !edit.profile}
          className="h-12 min-w-[288px] text-sm font-semibold"
        >
          {t('save')}
        </Button>
      </div>

      {data?.plans?.length && (
        <div className="flex justify-center items-center px-14 py-9 rounded-2xl w-full m-auto bg-gray-100">
          <Button
            type="button"
            variant="outlined"
            onClick={() => {
              if (!access?.features?.ticto_code) {
                modalActions.open({ id: Modals.DELETE_INFO })
              } else {
                router.push(
                  'https://dash.ticto.com.br/subscription-verification'
                )
              }
            }}
            className="w-[166px] bg-transparent min-w-[166px] h-[40px] max-h-[40px] text-red-800"
          >
            {t('delete')}
          </Button>
        </div>
      )}

      <ModalInfo />
      <DeleteAccountModal />
      <ModalWaller />
    </>
  )
}
