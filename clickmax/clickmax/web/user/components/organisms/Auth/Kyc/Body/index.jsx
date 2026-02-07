'use client'

import { Button, Icons, Input, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { currentVersion } from '@clickmax/config/kyc'
import { useEffect, useMemo, useState } from 'react'
import { kyc as kycConf } from '@clickmax/config'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import { z } from 'zod'

import { CheckboxGroupKyc, RadioGroupKyc } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import { ErrorText } from '@/components/atoms'
import { useLocale, useErrors } from '@/hooks'
import { cn } from '@/utils/classnames'
import { CopyrightFooter } from '@/components/organisms/App'

const version = currentVersion

function builderSchema (id) {
  const questionsVersion = kycConf.find(
    item => item.version === version
  ).questions
  const questionPosition = questionsVersion.findIndex(item => item.id === id)
  const questionsData = questionsVersion[questionPosition]

  const type = questionsData.type
  let value = {}

  switch (type) {
    case 'textField':
      value = z.object({
        [questionsData.id]: z
          .string({ message: 'Error.inputText' })
          .min(1, { message: 'Error.inputText' }),
      })
      break
    case 'radioField':
      value = z.object({
        [questionsData.id]: z
          .string({ message: 'Error.inputRadio' })
          .min(1, { message: 'Error.inputRadio' }),
      })
      break
    case 'checkboxField':
      value = z
        .object({
          [questionsData.id]: z
            .string({ message: 'Error.inputRadio' })
            .min(1, { message: 'Error.inputRadio' }),
          other: z.string().optional(),
        })
        .refine(
          (data) => {
            if (
              data?.[questionsData.id]?.includes('other') &&
              data?.other === ''
            ) {
              return false
            }

            return true
          },
          {
            message: 'Error.inputText',
            path: [questionsData.id],
          }
        )
      break
  }

  return value
}

export default function Body () {
  const { locale } = useLocale()
  const t = useTranslations('Kyc')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)
  const router = useRouter()

  const [questionId, setQuestionId] = useState('question01')

  const questionsVersion = kycConf.find(
    item => item.version === version
  ).questions
  const questionPosition = questionsVersion.findIndex(
    item => item.id === questionId
  )
  const questionsData = questionsVersion[questionPosition]
  const previousQuestion = questionsVersion[questionPosition - 1]
  const nextQuestion = questionsVersion[questionPosition + 1]
  const lastQuestionPosition = questionsVersion.length - 1
  const lastQuestion = questionsVersion[lastQuestionPosition]
  const isPrimaryQuestion = questionsData.id === 'question01'
  const percentageCompletion =
    ((questionPosition + 1) / (lastQuestionPosition + 1)) * 100

  const imageQuestions = {
    question01: '/images/kyc/kyc-03.webp',
    question02: '/images/kyc/kyc-03.webp',
    question03: '/images/kyc/kyc-04.webp',
    question04: '/images/kyc/kyc-04.webp',
    question05: '/images/kyc/kyc-05.webp',
    projectName: '/images/kyc/kyc-05.webp',
  }

  const {
    user: { profile },
    project: {
      allProjectList: { data },
    },
    kyc: { data: dataKyc },
  } = useSnapshot(globalStore)

  const isProjectExists = data?.length <= 1

  const getProfile = async () => {
    await globalActions.user.getProfile()
  }

  const getProjects = async () => {
    await globalActions.project.allProjectList()
  }

  useEffect(() => {
    getProfile()
    getProjects()
  }, [])

  const schema = useMemo(() => {
    return builderSchema(questionId, locale)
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

  function verifyIsExistsDataKyc (id) {
    const isExistsDataKyc = dataKyc[id]

    if (isExistsDataKyc) {
      if (isExistsDataKyc.value?.includes('other')) {
        const valueDataArray = isExistsDataKyc.value?.split(',')
        const otherIndex = valueDataArray?.findIndex(item =>
          item?.includes('other')
        )
        const [other, valueOther] = valueDataArray[otherIndex]?.split(':')
        valueDataArray[otherIndex] = other
        setValue(id, valueDataArray.join(','))
        setValue('other', decodeURIComponent(valueOther))
      } else {
        setValue(id, isExistsDataKyc.value)
      }
    } else {
      setValue(id, '')
    }
  }

  async function onSubmit (data) {
    const keyData = Object.keys(data)[0]
    let valueData = Object.values(data)[0]

    if (data?.other !== '') {
      const valueDataArray = valueData?.split(',')
      const otherIndex = valueDataArray?.findIndex(item => item === 'other')

      valueDataArray[otherIndex] = `other:${encodeURIComponent(data?.other)}`
      valueData = valueDataArray.join(',')

      resetField('other')
    }

    globalActions.kyc.set(keyData, {
      value: valueData,
    })

    if (
      !(nextQuestion?.id === 'projectName' && !isProjectExists) &&
      lastQuestion?.id !== questionId
    ) {
      setQuestionId(nextQuestion?.id)
      verifyIsExistsDataKyc(nextQuestion?.id)
      return
    }

    const newDataKyc = {
      ...dataKyc,
      [keyData]: valueData,
    }

    if (newDataKyc?.projectName) {
      delete newDataKyc.projectName
    }

    const { firstName, lastName, email, phone } = profile

    const projectName =
      Object.keys(data)[0] === 'projectName' && Object.values(data)[0]

    const newData = {
      name: `${firstName} ${lastName}`,
      email,
      phone,
      kyc: {
        version,
        data: newDataKyc,
      },
    }
    const { isSuccess, error } = await globalActions.user.updateProfile(
      profile.id,
      newData
    )

    if (isSuccess) {
      if (!isProjectExists) {
        await getProfile()
        router.push('/welcome')
        return
      }

      const {
        isSuccess: isSuccessCreateProject,
        response: responseCreateProject,
        error: errorCreateProject,
      } = await globalActions.project.create({ name: projectName })

      if (isSuccessCreateProject) {
        globalActions.project.setProjectSelected(
          responseCreateProject.project.id
        )
        router.push(
          `/projects/${responseCreateProject.project.slug}/edit/dashboard`
        )
      } else {
        globalActions.toast.open({
          type: 'error',
          description: getMessage(
            errorCreateProject?.code,
            errorCreateProject?.field
          ),
        })
      }
    } else {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
  }

  function onPrevious () {
    setQuestionId(previousQuestion.id)
    verifyIsExistsDataKyc(previousQuestion.id)
    clearErrors()
  }

  const RadioComponent = useMemo(() => {
    return (
      <RadioGroupKyc
        {...register(questionId)}
        items={questionsData.answers}
        value={value}
        onChange={(valueItem) => {
          clearErrors()
          setValue(questionId, valueItem)
        }}
      />
    )
  }, [questionId, value, setValue])

  function handleOnChangeCheckbox (valueItem, arrayString) {
    const array = arrayString?.split(',').filter(Boolean)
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
        items={questionsData.answers}
        value={value}
        onChange={(valueItem) => {
          const arrayString = handleOnChangeCheckbox(valueItem, value)
          clearErrors()
          setValue(questionId, arrayString)
        }}
      />
    )
  }, [questionId, value, setValue])

  return (
    <div className="relative min-h-screen h-full bg-[#F8F9FA]">
      <div className="absolute top-1 left-0 bg-details-outline w-screen h-2">
        <div
          className="absolute inset-0 h-2 bg-primary-ultra"
          style={{ width: `${percentageCompletion}%` }}
        />
      </div>
      <div className="max-w-[1240px] w-full mx-auto my-8 md:my-20 px-4 flex flex-col md:flex-row items-start gap-6 md:gap-28">
        <div className="relative flex flex-col p-6 md:p-9 pt-16 md:pt-20 bg-white rounded-xl max-w-[507px] w-full">
          {!isPrimaryQuestion && (
            <Icons.NeutralArrow
              onClick={onPrevious}
              className="absolute top-4 left-6 md:left-9 rotate-180 w-9 h-9 fill-primary-ultra bg-[#F8F9FA] p-2.5 rounded-full cursor-pointer hover:bg-[#F8F9FA]/70"
            />
          )}
          <h1 className="text-2xl text-primary-ultra font-medium font-manrope leading-tight -tracking-[2%] mb-2 md:mb-10">
            {questionsData.title[locale]}
            {isPrimaryQuestion && profile?.firstName}
          </h1>

          <p
            className={cn(
              'text-base text-[#717984] font-medium font-manrope leading-tight -tracking-[0.5%] mb-0 md:mb-36',
              {
                'mb-0 md:mb-16': isPrimaryQuestion,
              }
            )}
          >
            {questionsData.description[locale]}
          </p>

          {isPrimaryQuestion && (
            <span className="text-lg text-[#494B4F] font-medium font-manrope leading-tight -tracking-[0.5%] mb-20 hidden md:block">
              {t('text')}
            </span>
          )}

          <Image
            className="w-fit h-[233px] hidden md:block"
            src={imageQuestions[questionId]}
            alt="Imagem Kyc"
            width={300}
            height={233}
          />
        </div>

        <div className="flex flex-col w-full bg-white md:bg-transparent p-6 md:p-0 rounded-xl md:rounded-none">
          <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
            <span className="text-[#494b4f] text-xl md:text-2xl font-medium font-manrope leading-snug">
              {questionsData.question[locale]}
            </span>

            <div className="mt-6 md:mt-14 mb-10 flex flex-col gap-1 w-full">
              {questionsData.type === 'textField' && (
                <Input.Field
                  {...register(questionId)}
                  onChange={(valueItem) => {
                    clearErrors()
                    setValue(questionId, valueItem.target.value)
                  }}
                  defaultValue={value}
                  size="medium"
                  placeholder={questionsData?.label?.[locale]}
                  error={questionId in errors}
                />
              )}
              {questionsData.type === 'radioField' && RadioComponent}
              {questionsData.type === 'checkboxField' && CheckboxComponent}
              {value?.includes('other') && (
                <TextArea
                  {...register('other')}
                  onChange={(valueItem) => {
                    clearErrors()
                    setValue('other', valueItem.target.value)
                  }}
                  size="medium"
                  placeholder={t('Field.other')}
                  error={'other' in errors}
                  className="mt-4"
                />
              )}
              {!!Object.values(errors)?.length && (
                <ErrorText>{t(Object.values(errors)?.[0]?.message)}</ErrorText>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary min-w-full md:min-w-[176px] flex justify-center items-center"
              isLoading={isSubmitting}
            >
              {t('continue')}
            </Button>
          </form>
        </div>
      </div>
      <CopyrightFooter />
    </div>
  )
}
