import { Button, Input, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import AvatarComponent from '@/components/atoms/avatar'
import ErrorText from '@/components/atoms/error-text'
import IconsAtoms from '@/components/atoms/icons'
import CheckboxGroupKyc from '@/components/molecules/checkbox-group-kyc'
import FileDrop from '@/components/molecules/file-drop'
import { RadioGroupKyc } from '@/components/molecules/radio-group-kyc'
import { kycCurrentVersion, kycData } from '@/constants/kyc-data'
import useLocale from '@/hook/use-locale'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import { useSignedUrlMutation } from '@/services/products/use-products-mutation'
import {
  useCreateProjectMutation,
  useSignedIconUrlMutation,
} from '@/services/projects/use-projects-mutations'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { setDefaultProject } from '@/utils/set-default-project'

type LocaleType = 'pt-BR' | 'en-US'

type ImageUpload = { file: File; imageUrl: string }

const version = kycCurrentVersion

function builderSchema(id: string) {
  const questionsVersion =
    kycData.find((item: { version: string }) => item.version === version)?.questions || []

  const questionPosition = questionsVersion.findIndex((item: { id: string }) => item.id === id)

  if (questionPosition === -1) {
    throw new Error(`Pergunta com ID "${id}" não encontrada.`)
  }

  const questionsData = questionsVersion[questionPosition]

  if (!questionsData || !questionsData.type) {
    throw new Error(`Dados da pergunta com ID "${id}" estão incompletos.`)
  }

  const type = questionsData.type
  let value: z.ZodType<unknown> = z.object({})

  switch (type) {
    case 'textField':
      value = z.object({
        [questionsData.id]: z.string().min(1, { message: 'kycText' }),
      })
      break
    case 'radioField':
      value = z.object({
        [questionsData.id]: z.string().min(1, { message: 'kycRadio' }),
      })
      break
    case 'checkboxField':
      value = z
        .object({
          [questionsData.id]: z.string().min(1, { message: 'kycRadio' }),
          other: z.string().optional(),
        })
        .refine(
          (data: { [key: string]: string | undefined }) => {
            if (data?.[questionsData.id]?.includes('other') && data?.other === '') {
              return false
            }

            return true
          },
          {
            message: 'kycText',
            path: [questionsData.id],
          },
        )
      break
    case 'form':
      value = z.object({
        [questionsData.id]: z.string().min(1, { message: 'kycText' }),
      })
      break
  }

  return value
}

export default function Kyx() {
  const { t: translations } = useTranslation()
  const t = translations('Kyc', { returnObjects: true })
  const t2 = translations('SchemaErrors', { returnObjects: true })

  const [dataKyc, setDataKyc] = useState<Record<string, { value: string }>>({})
  const [questionId, setQuestionId] = useState('question01')
  const [image, setImage] = useState<ImageUpload | undefined>()
  const [selectedEmoji, setSelectedEmoji] = useState<string>('🍎')

  const { data: user } = useUserQuery()

  const { locale } = useLocale() as { locale: LocaleType }
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()

  const locales = {
    'pt-BR': 'pt',
    'en-US': 'en',
  } as const

  const { mutateAsync: updateProfile, isSuccess } = temisRepository.useUpdateUser()
  const { setDefaultProject: setDefaultProjectTemis } = temisRepository

  const { mutateAsync: createProject, isPending: isPendingCreateProject } =
    useCreateProjectMutation()

  const { mutateAsync: getSignedIconUrl } = useSignedIconUrlMutation()
  const { mutateAsync: getSignedUrl, isPending: isPendingSignedUrl } = useSignedUrlMutation()

  const questionsVersion =
    kycData.find((item: { version: string }) => item.version === version)?.questions || []
  const questionPosition = questionsVersion.findIndex(
    (item: { id: string }) => item.id === questionId,
  )
  const questionsData = questionsVersion[questionPosition]
  const nextQuestion = questionsVersion[questionPosition + 1]
  const lastQuestionPosition = questionsVersion.length - 1
  const lastQuestion = questionsVersion[lastQuestionPosition]
  const isPrimaryQuestion = questionsData?.id === 'question01'
  const percentageCompletion = ((questionPosition + 1) / (lastQuestionPosition + 1)) * 100

  const schema = useMemo(() => {
    return builderSchema(questionId)
  }, [questionId])

  const {
    register,
    setValue,
    clearErrors,
    resetField,
    formState: { errors, isSubmitting },
    handleSubmit,
    watch,
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
  })

  const value = watch(questionId)

  function verifyIsExistsDataKyc(id: string) {
    const isExistsDataKyc = dataKyc[id] as unknown as { value: string } | undefined

    if (isExistsDataKyc?.value) {
      if (isExistsDataKyc.value.includes('other')) {
        const valueDataArray = isExistsDataKyc.value.split(',')
        const otherIndex = valueDataArray.findIndex((item) => item?.includes('other'))
        const [other, valueOther] =
          typeof valueDataArray[otherIndex] === 'string'
            ? valueDataArray[otherIndex]!.split(':')
            : ['', '']
        valueDataArray[otherIndex] = other || ''
        setValue(id, valueDataArray.join(','))
        setValue('other', decodeURIComponent(valueOther || ''))
      } else {
        setValue(id, isExistsDataKyc.value)
      }
    } else {
      setValue(id, '')
    }
  }

  async function onSubmit(data: Record<string, string> & { other?: string }) {
    const keyData = Object.keys(data as Record<string, unknown>)[0] as string
    let valueData = Object.values(data as Record<string, unknown>)[0] as string

    if (data?.other && valueData) {
      const valueDataArray = valueData.split(',')
      const otherIndex = valueDataArray.findIndex((item: string) => item === 'other')

      valueDataArray[otherIndex] = `other:${encodeURIComponent(data.other)}`
      valueData = valueDataArray.join(',')
      resetField('other')
    }

    setDataKyc((prev: Record<string, { value: string }>) => ({
      ...prev,
      [keyData]: {
        value: valueData,
      },
    }))

    if (lastQuestion?.id !== questionId && nextQuestion) {
      setQuestionId(nextQuestion?.id)
      verifyIsExistsDataKyc(nextQuestion?.id)
      return
    }

    const newDataKyc = {
      ...dataKyc,
      [keyData]: {
        value: valueData,
      },
    }

    const newData = {
      name: `${user?.profile.firstName} ${user?.profile.lastName}`,
      email: user?.profile.email,
      phone: user?.profile.phone,
      kyc: {
        version,
        data: newDataKyc,
      },
    }

    await updateProfile(
      {
        data: newData,
      },
      {
        onSuccess: () => {
          void createProject(
            { projectName: value },
            {
              onSuccess: async ({ slug, id }) => {
                setDefaultProject(slug, id)
                await setDefaultProjectTemis(slug)

                if (image?.file) {
                  void getSignedIconUrl(
                    { projectSlug: slug, mimetype: image?.file.type },
                    {
                      onSuccess(res) {
                        void getSignedUrl(
                          {
                            signedUrl: res.signedUrl,
                            payload: {
                              method: 'PUT',
                              body: image?.file,
                            },
                          },
                          {
                            onSuccess: () => {
                              void navigate({ to: `/${orgSlug}/creator/overview` })
                              appToast.success({
                                title: t.Toast.title,
                                description: t.Toast.description,
                              })

                              return
                            },
                          },
                        )
                      },
                    },
                  )
                }
              },
            },
          )
        },
      },
    )
  }

  const RadioComponent = useMemo(() => {
    return (
      <RadioGroupKyc
        {...register(questionId)}
        items={questionsData?.answers || []}
        value={value}
        onChange={(valueItem: string) => {
          clearErrors()
          setValue(questionId, valueItem)
        }}
      />
    )
  }, [questionId, value, setValue])

  function handleOnChangeCheckbox(valueItem: string, arrayString?: string) {
    const array = (arrayString || '').split(',').filter(Boolean)
    const index = array.indexOf(valueItem)

    if (index === -1) {
      array.push(valueItem)
    } else {
      array.splice(index, 1)
    }

    return array.join(',')
  }

  const CheckboxComponent = useMemo(() => {
    return (
      <CheckboxGroupKyc
        {...register(questionId)}
        items={questionsData?.answers || []}
        value={value}
        onChange={(valueItem: string) => {
          const arrayString = handleOnChangeCheckbox(valueItem, value)
          clearErrors()
          setValue(questionId, arrayString)
        }}
      />
    )
  }, [questionId, value, setValue])

  const uploadImage = (files: File[]) => {
    if (!files.length) return

    const file = files[0]
    if (!file) return
    const imageUrl = URL.createObjectURL(file)

    setImage({ file, imageUrl })
    setValue('thumbnail', file)
  }

  const emojis = ['🍎', '🐶', '⚽️', '🚗', '📸', '🚩', '🇺🇸', '🍔', '💸', '🥗️', '💄', '💋']

  const handleSelectEmoji = (emoji: string) => {
    const canvas = document.createElement('canvas')
    const size = 164
    canvas.width = size
    canvas.height = size

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, size, size)

    ctx.font = '100px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(emoji, size / 2, size / 2)

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'emoji.png', { type: 'image/png' })
        const imageUrl = URL.createObjectURL(file)

        setImage({ file, imageUrl })
      }
    }, 'image/png')
  }

  useEffect(() => {
    handleSelectEmoji('🍎')
  }, [])

  const FormComponent = useMemo(() => {
    return (
      <div className="flex w-full max-w-[551px] flex-col gap-4">
        <div className="flex w-full flex-col gap-2 text-start font-semibold text-[#565C61] text-base">
          <p className="">{questionsData?.answers[0]?.answer?.[locales[locale]]}</p>
          <Input.Field
            {...register(questionId)}
            onChange={(valueItem: React.ChangeEvent<HTMLInputElement>) => {
              clearErrors()
              setValue(questionId, valueItem.target.value)
            }}
            defaultValue={value}
            size="small"
            placeholder={questionsData?.label?.[locales[locale]]}
            error={questionId in errors}
          />
        </div>
        <div className="flex w-full flex-col gap-2 text-start font-semibold text-[#565C61] text-base">
          <p className="">{questionsData?.answers[1]?.answer?.[locales[locale]]}</p>
          <div className="flex w-full flex-col items-center gap-5 rounded-2xl border border-[#DDDEDE] bg-white/70 p-6 sm:h-[228px] sm:flex-row">
            <div className="flex w-full max-w-[171px] flex-col items-center gap-4">
              <AvatarComponent
                src={image?.imageUrl || ''}
                fallback={''}
                fallbackClassName="h-[80px] w-[80px]"
                delayMs={600}
                className="h-[80px] w-[80px]"
              />
              <FileDrop
                fileDropConfig={{
                  onDrop: (files) => {
                    void uploadImage(files)
                    setSelectedEmoji('')
                  },
                }}
              >
                <Button
                  type="button"
                  variant="outlined"
                  className="cm-input-solid-primary flex min-w-[171px] items-center justify-center gap-2 ring-0 transition-all duration-300"
                >
                  <IconsAtoms.Uploads />
                  Enviar imagem
                </Button>
              </FileDrop>
            </div>

            <div className="box-icons custom-scrollbar grid w-full grid-cols-3 gap-4 overflow-auto px-3 py-0.5 sm:max-h-[178px] sm:grid-cols-4 sm:pr-4 sm:pl-0.5">
              {emojis.map((emoji, index) => {
                const isSelected = selectedEmoji === emoji
                return (
                  <button
                    type="button"
                    key={index + 1}
                    onClick={() => {
                      setSelectedEmoji(emoji)
                      handleSelectEmoji(emoji)
                    }}
                    className={cn(
                      'flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border text-4xl transition-all duration-300',
                      isSelected && 'border-[#679300] bg-[#F3FFE8]',
                    )}
                  >
                    {emoji}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }, [questionId, value, setValue, image])

  if (isSuccess) {
    return null
  }

  return (
    <section className="relative h-full min-h-screen w-full bg-gradient-to-b from-[#FFFFFF1F] to-[#FFFFFF00] p-8">
      <IconsAtoms.ClickmaxV2 className="m-auto" />
      <div className="absolute top-20 left-0 h-[5px] w-screen bg-[#DEE0E2]">
        <div
          className="absolute inset-0 h-[5px] bg-[#3A3D41]"
          style={{ width: `${percentageCompletion}%` }}
        />
      </div>
      <div className="mx-auto my-24 flex w-full max-w-[1344px] flex-col items-start gap-6 md:mt-[170px] md:mb-2 md:flex-row md:gap-28">
        <div className="flex w-full flex-col rounded-xl bg-white p-6 md:rounded-none md:bg-transparent md:p-0">
          <form
            className="flex flex-col items-center text-center"
            onSubmit={(e) => {
              e.preventDefault()
              void handleSubmit(onSubmit)(e)
            }}
          >
            <p className="max-w-[481px] font-bold font-plus-jakarta-sans text-[#1C2024] text-xl leading-snug md:text-[32px]">
              <span className="capitalize">{isPrimaryQuestion && user?.profile.firstName}</span>
              {questionsData?.question[locales[locale]]}
            </p>
            {questionsData?.description && (
              <p className="max-w-[520px] pt-5 font-inter font-normal text-[#565C61] text-lg">
                {questionsData?.description[locales[locale]]}
              </p>
            )}

            <div className="relative my-6 flex w-full flex-col items-center gap-1 md:my-8">
              {questionsData?.type === 'radioField' && RadioComponent}
              {questionsData?.type === 'checkboxField' && CheckboxComponent}
              {questionsData?.type === 'form' && FormComponent}
              {value?.includes('other') && (
                <TextArea
                  {...register('other')}
                  onChange={(valueItem: React.ChangeEvent<HTMLTextAreaElement>) => {
                    clearErrors()
                    setValue('other', valueItem.target.value)
                  }}
                  size="medium"
                  placeholder={t.Field.other}
                  error={'other' in errors}
                  className="mt-4"
                />
              )}
              {!!Object.values(errors)?.length && (
                <div className="lef-0 absolute top-full stroke-red-500 text-red-500">
                  <ErrorText>
                    {t2[Object.values(errors)?.[0]?.message as keyof typeof t2]}
                  </ErrorText>
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || isPendingCreateProject || isPendingSignedUrl}
              variant="solid"
              colorScheme="black"
              className="flex min-w-full items-center justify-center md:min-w-[480px]"
              isLoading={isSubmitting || isPendingCreateProject || isPendingSignedUrl}
            >
              {t.continue}
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}
