'use client'

import { useForm, FormProvider } from 'react-hook-form'
import { useState, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { DEFAULT_STEPS, START_STEPS } from '@/constants/membersArea'
import { CourseSteps } from '@/components/molecules/CourseSteps'
import { StepContent } from '@/components/molecules/StepContent'
import { getTodayWithMidnight } from '@/utils/getTodayWithMidnight'
import { CourseSchema } from '@/schemas'
import { useTranslations } from 'next-intl'
import { globalActions } from '@/store'
import { useRouter, useParams } from 'next/navigation'
import { membersAreaActions } from '@/store/ducks/membersArea'

export default function Body () {
  const params = useParams()
  const { membersAreaId, courseId } = params
  const t = useTranslations('CreateMembersArea.CreateCourse')
  const [seconds, setSeconds] = useState(0)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(prevSeconds => prevSeconds + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = () => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hrs > 0) {
      return `${hrs}h`
    } else if (mins > 0) {
      return `${mins}m`
    } else {
      return `${secs}s`
    }
  }

  const formMethods = useForm({
    resolver: zodResolver(CourseSchema),
    mode: 'all',
    defaultValues: {
      courseInformation: {
        id: '',
        name: '',
        tags: [],
        description: ''
      },
      courseAccess: {
        products: [],
        releaseAt: getTodayWithMidnight()
      },
      courseImage: {
        id: null,
        logo: '',
        logoUrl: '',
        capa: '',
        bannerUrl: ''
      },
      courseTrailer: {
        id: null,
        trailer: '',
        trailerUrl: ''
      },
      step: START_STEPS,
    },
  })

  const {
    getValues,
    watch,
    reset,
  } = formMethods

  const [steps, setSteps] = useState(DEFAULT_STEPS)
  const step = watch('step')

  function checkEmptyFields (obj) {
    if (!obj || typeof obj !== 'object') return true

    return Object.entries(obj).some(([key, value]) => {
      if (key === 'description') return false

      if (value === undefined || value === null || value === '') return true

      if (Array.isArray(value)) return value.length === 0 || value.some(checkEmptyFields)

      if (typeof value === 'object') return checkEmptyFields(value)

      return false
    })
  }

  const { courseInformation, courseAccess, courseImage, courseTrailer } = watch()

  const toggleCompleted = (indexStepToUpdate) => {
    setSteps(prevSteps =>
      prevSteps.map(step =>
        step.indexStep === indexStepToUpdate
          ? { ...step, completed: true }
          : step
      )
    )
  }

  function defineTypeFile (filename) {
    const extension = filename.split('.').pop().toLowerCase()
    const types = {
      png: 'image/png',
      mp4: 'video/mp4',
      jpg: 'image/jpeg',
      svg: 'image/svg+xml',
    }
    return types[extension] || ''
  }

  async function createFileFromUrl (url) {
    try {
      const cleanUrl = url.includes('?') ? url.split('?')[0] : url
      const filename = cleanUrl.split('/').pop()
      const fileType = defineTypeFile(filename)
      const response = await fetch(cleanUrl)

      const blob = await response.blob()
      const file = new File([blob], filename, { type: fileType })
      return file
    } catch (error) {
      return null
    }
  }

  useEffect(() => {
    async function loadCourse () {
      if (courseId !== undefined) {
        const { isSuccess, response } = await membersAreaActions.getCourse(courseId)
        if (isSuccess) {
          setSteps(prevSteps =>
            prevSteps.map(step => ({
              ...step,
              completed: true,
            }))
          )
          const fileLogo = response.coverImage ? await createFileFromUrl(response.coverImage) : null
          const fileCapa = response.bannerImage ? await createFileFromUrl(response.bannerImage) : null
          const fileTrailer = response.bannerVideo ? await createFileFromUrl(response.bannerVideo) : null
          formMethods.setValue('courseInformation', {
            id: response.id,
            name: response.name,
            tags: response.courseTags.map(tag => ({ name: tag, value: tag })),
            description: response.description
          })
          formMethods.setValue('courseAccess', {
            products: response.products.map(product => ({ id: product.id, value: product.name })),
            releaseAt: response.releaseAt ? new Date(response.releaseAt) : '',
          })
          formMethods.setValue('courseImage', {
            logo: fileLogo ? [fileLogo] : [],
            logoUrl: response.coverImage,
            capa: fileCapa ? [fileCapa] : [],
            bannerUrl: response.bannerImage
          })
          formMethods.setValue('courseTrailer', {
            trailer: fileTrailer ? [fileTrailer] : [],
            trailerUrl: response.bannerVideo
          })
        }
      }
    }

    loadCourse()
  }, [courseId])

  useEffect(() => {
    const fieldsFilledCourseInformation = checkEmptyFields(courseInformation)
    const fieldsFilledCourseAccess = checkEmptyFields(courseAccess)
    const fieldsFilledCourseImage = checkEmptyFields(courseImage)
    const fieldsFilledCourseTrailer = checkEmptyFields(courseTrailer)

    if (step === 0 && !fieldsFilledCourseInformation) {
      toggleCompleted(0)
    } else if (step === 1 && !fieldsFilledCourseAccess) {
      toggleCompleted(1)
    } else if (step === 2 && !fieldsFilledCourseImage) {
      if (
        (!courseId && courseImage.capa && courseImage.capa[0] &&
          !courseId && courseImage.logo && courseImage.logo[0]) ||
        (courseId && courseImage.bannerUrl && courseImage.logoUrl)
      ) {
        toggleCompleted(2)
      } else {
        globalActions.toast.open({
          type: 'error',
          title: t('errorCreateCourse'),
          description: t('errorCreateCourseImage')
        })
      }
    } else if (step === 3 && !fieldsFilledCourseTrailer) {
      if (
        (!courseId && courseTrailer.trailer && courseTrailer.trailer[0]) ||
        (courseId && courseTrailer.trailerUrl)
      ) {
        toggleCompleted(3)
      } else {
        globalActions.toast.open({
          type: 'error',
          title: t('errorCreateCourse'),
          description: t('errorCreateCourseTrailer')
        })
      }
    }
  }, [step])

  const currentStepTitle = steps[step].name
  const currentStepButton = steps[step].button

  function setFormType (step) {
    formMethods.setValue('step', step)
  }

  async function handleCourseCreation () {
    const dataResponse = getValues()
    const body = {
      name: dataResponse.courseInformation.name,
      description: dataResponse.courseInformation.description,
      releaseAt: new Date(dataResponse.courseAccess.releaseAt).toISOString(),
      bannerImage: dataResponse.courseImage.bannerUrl
        ? dataResponse.courseImage.bannerUrl.includes('?')
          ? dataResponse.courseImage.bannerUrl.split('?')[0]
          : dataResponse.courseImage.bannerUrl
        : null,
      coverImage: dataResponse.courseImage.logoUrl
        ? dataResponse.courseImage.logoUrl.includes('?')
          ? dataResponse.courseImage.logoUrl.split('?')[0]
          : dataResponse.courseImage.logoUrl
        : null,
      bannerVideo: dataResponse.courseTrailer.trailerUrl
        ? dataResponse.courseTrailer.trailerUrl.includes('?')
          ? dataResponse.courseTrailer.trailerUrl.split('?')[0]
          : dataResponse.courseTrailer.trailerUrl
        : null,
      courseTags: dataResponse.courseInformation.tags.map(tag => tag.name),
      membersAreaId: membersAreaId && membersAreaId.length === 36 ? membersAreaId : null,
      products: dataResponse.courseAccess.products.map(product => ({ id: product.id, name: product.value }))
    }

    try {
      setLoading(true)

      let response = null
      if (courseId) {
        response = await membersAreaActions.updateCourse(courseId, body)
      } else {
        response = await membersAreaActions.createCourse(body)
      }

      if (response.isSuccess) {
        const uploadPromises = []

        if (dataResponse.courseImage.bannerUrl.includes('?') && dataResponse.courseImage.capa && dataResponse.courseImage.capa[0]) {
          uploadPromises.push(membersAreaActions.uploadFile(dataResponse.courseImage.bannerUrl, dataResponse.courseImage.capa.type, dataResponse.courseImage.capa[0]))
        }

        if (dataResponse.courseImage.logoUrl.includes('?') && dataResponse.courseImage.logo && dataResponse.courseImage.logo[0]) {
          uploadPromises.push(membersAreaActions.uploadFile(dataResponse.courseImage.logoUrl, dataResponse.courseImage.logo[0].type, dataResponse.courseImage.logo[0]))
        }

        if (dataResponse.courseTrailer.trailerUrl.includes('?') && dataResponse.courseTrailer.trailer && dataResponse.courseTrailer.trailer[0]) {
          uploadPromises.push(membersAreaActions.uploadFile(dataResponse.courseTrailer.trailerUrl, dataResponse.courseTrailer.trailer[0].type, dataResponse.courseTrailer.trailer[0]))
        }

        await Promise.all(uploadPromises)

        globalActions.toast.open({
          type: 'success',
          title: t('successCreateCourse'),
          description: t('successCreateCourseDescription'),
        })
        setLoading(false)
        reset()
        router.push(`/members-area/${membersAreaId}/course/${response.response.id}/modules/create`)
      } else {
        setLoading(false)
        globalActions.toast.open({
          type: 'error',
          title: t('errorCreateCourse'),
          description: t('errorCreateCourseDescription')
        })
      }
    } catch (error) {
      setLoading(false)
      globalActions.toast.open({
        type: 'error',
        title: t('errorCreateCourse'),
        description: t('errorCreateCourseDescription')
      })
    }
  }

  function handleNextFormType () {
    switch (step) {
      case 0:
        nextStep()
        break
      case 1:
        setSeconds(0)
        if (courseAccess.products.length > 0) {
          nextStep()
        }
        break
      case 2:
        if (
          (!courseId && courseImage.capa && courseImage.capa[0] &&
            !courseId && courseImage.logo && courseImage.logo[0]) ||
          (courseId && courseImage.bannerUrl && courseImage.logoUrl)
        ) {
          setSeconds(0)
          nextStep()
        } else {
          globalActions.toast.open({
            type: 'error',
            title: t('errorCreateCourse'),
            description: t('errorCreateCourseImage')
          })
        }
        break
      case 3:
        if (
          (!courseId && courseTrailer.trailer && courseTrailer.trailer[0]) ||
        (courseId && courseTrailer.trailerUrl)
        ) {
          setSeconds(0)
          handleCourseCreation()
        } else {
          globalActions.toast.open({
            type: 'error',
            title: t('errorCreateCourse'),
            description: t('errorCreateCourseTrailer')
          })
        }
        break
    }
  }

  const nextStep = () => {
    const currentStep = step
    const stepsSize = steps.length - 1
    const isFinish = stepsSize <= currentStep
    const nextStep = isFinish ? currentStep : currentStep + 1

    setFormType(nextStep)
    toggleCompleted(step)
  }

  const handleChangeStep = (indexStep) => {
    const currentStep = indexStep
    const stepsSize = steps.length - 1
    const isFinish = stepsSize <= currentStep
    const nextStep = isFinish ? currentStep : currentStep

    setFormType(nextStep)
  }

  const args = {
    step,
    steps,
    handleNextFormType,
    currentStepTitle,
    currentStepButton,
    nextStep,
    formatTime,
    handleChangeStep,
    ...formMethods,
  }

  return (
    <FormProvider {...args}>
      <div className="flex flex-col m-3">
        <div className="flex flex-row gap-9">
          <CourseSteps />
          <StepContent loading={loading} />
        </div>
      </div>
    </FormProvider>
  )
}
