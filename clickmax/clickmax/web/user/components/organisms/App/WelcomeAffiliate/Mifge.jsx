'use client'

import { useTranslations } from 'next-intl'
import { motion } from 'framer-motion'
import { Button } from '@clickmax/ui'
import Image from 'next/image'
import { cn } from '@/utils/classnames'
import { globalActions, globalStore } from '@/store'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { coursesActions } from '@/store/ducks/courses'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { projectStore } from '@/store/ducks/project'
import { onboardingActions } from '@/store/ducks/onboarding'

export default function Mifge () {
  const onboardingMifgeTranslations = useTranslations('Onboarding.Mifge')

  const router = useRouter()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    project: { allProjectList, edit },
    courses: { show },
  } = useSnapshot(globalStore)

  useEffect(() => {
    coursesActions.show('mifge')
  }, [projectStore.refetch])

  const handleMifgeProjectCreate = async (funnel) => {
    const baseName = funnel === 'firstProject' ? 'Projeto de Flexibilidade' : 'Projeto de Inteligência Artificial'

    const checkDuplicateItems = name => allProjectList.data.some(item => item.name === name)

    function getUniqueName (baseName, counter = 0) {
      const name = `${baseName}${counter > 0 ? `-${counter}` : ''}`
      return checkDuplicateItems(name) ? getUniqueName(baseName, ++counter) : name
    }

    const name = getUniqueName(baseName)

    const { isSuccess, error, response } = await globalActions.project.create({ name })

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Projects', ...error },
      })
      return
    }

    if (error && error?.code !== 'PLAN_EXCEEDED') {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
      return
    }

    if (isSuccess && response) {
      const dataFunnel = {
        name: funnel === 'firstProject' ? 'funil de flexibilidade' : 'funil de inteligência artificial',
        domainId: response.domain.id,
        path: funnel === 'firstProject' ? 'flexibilidade' : 'inteligencia-artificial',
        active: true,
        description: funnel === 'firstProject' ? 'flexibilidade' : 'inteligência artificial',
        publishTemplate: false
      }

      const projectSlug = response.project.slug

      const { response: projectData } = await globalActions.project.show({ projectSlug })

      const { isSuccess: funnelSuccess, error: funnelError, response: responseFunnel } = await globalActions.funnel.create({
        projectSlug,
        templateId: funnel === 'firstProject' ? show.data.funnels[0].id : show.data.funnels[1].id,
        ...dataFunnel,
      })

      if (funnelSuccess && projectData) {
        const newData = {
          ...projectData,
          setup: {
            ...projectData.setup,
            funnelId: responseFunnel.id
          }
        }

        const { error: projectError } = await globalActions.project.edit(projectSlug, newData)

        if (projectError) {
          globalActions.toast.open({
            type: 'error',
            description: getMessage(error?.code, error?.field),
          })
          return
        }
        onboardingActions.setAnimation('create')
        globalActions.modal.open({ id: Modals.ANIMATION_ONBOARDING })
        router.push(`/projects/${projectSlug}/onboarding`)
      }

      if (funnelError) {
        globalActions.toast.open({
          type: 'error',
          description: getMessage(error?.code, error?.field),
        })
      }
    }
  }

  return (
    <div className='flex bg-[#B3FF53] w-full justify-between min-h-[484px] p-10 mt-[39px] gap-[50px] rounded-2xl'>
      <div
        className='flex flex-col w-full max-w-[292px] text-primary-900'
      >
        <h3 className='flex w-full text-[40px] font-semibold max-w-[292px] leading-[120%] -tracking-[0.8px] mt-4'>
          {onboardingMifgeTranslations('PrincipalCard.title')}
        </h3>
        <p className='flex w-full text-[22px] font-semibold max-w-[292px] leading-[120%] -tracking-[0.44px] mt-8'>
          {onboardingMifgeTranslations('PrincipalCard.description')}
        </p>
        <p className='flex w-full text-[22px] font-semibold max-w-[292px] leading-[120%] -tracking-[0.44px]'>
          {onboardingMifgeTranslations('PrincipalCard.secondDescription')}
        </p>
      </div>
      <div className='flex gap-x-[18px]'>
        <div className="flex flex-col items-center gap-y-8 w-full">
          <div className='flex bg-[#CABEE3] w-[378px] h-[306px] relative z-10 overflow-hidden rounded-[20px]'>
            <motion.div
              className='flex flex-col min-h-[410px] absolute w-full items-center justify-center -top-[100px]'
              whileHover={{ y: 102 }}
            >

              <p className='flex text-2xl mt-5 text-center font-semibold max-w-[168px] text-black-base leading-[120%] -tracking-[0.48px]'>Projeto de flexibilidade</p>
              <Image alt='funnel' className='min-w-[291px] min-h-[283px] mt-9' width={291} height={283} src='/images/mifge01.png' />
            </motion.div>
          </div>
          {show?.data?.funnels && show?.data?.funnels[0]?.projectSlug
            ? (<Button asChild size='large' variant='outlined' disabled={edit.isLoading} className={cn('w-full min-w-0 max-w-[288px] text-black-base ring-black-base bg-transparent')}>
              <Link href={`/projects/${show?.data?.funnels[0]?.projectSlug}/onboarding`}>
                {onboardingMifgeTranslations('PrincipalCard.access')}
              </Link>
            </Button>)
            : (<Button onClick={() => handleMifgeProjectCreate('firstProject')} disabled={edit.isLoading} size='large' variant='outlined' className={cn('w-full min-w-0 max-w-[288px] text-black-base ring-black-base bg-transparent')}>
              {onboardingMifgeTranslations('PrincipalCard.import')}
            </Button>)
          }
        </div>
        <div className="flex flex-col items-center gap-y-8 w-full">
          <div className='flex bg-[#B0CCCB] w-[378px] h-[306px] relative z-10 overflow-hidden rounded-[20px]'>
            <motion.div
              className='flex flex-col min-h-[410px] absolute w-full items-center justify-center -top-[100px]'
              whileHover={{ y: 102 }}
            >

              <p className='flex text-2xl mt-5 text-center font-semibold max-w-[256px] text-black-base leading-[120%] -tracking-[0.48px]'>Projeto<br /> de inteligência artificial</p>
              <Image alt='funnel' className='min-w-[291px] min-h-[292px] mt-9' width={291} height={292} src='/images/mifge02.png' />
            </motion.div>
          </div>
          {show?.data?.funnels && show?.data?.funnels[1]?.projectSlug
            ? (<Button asChild size='large' variant='outlined' disabled={edit.isLoading} className={cn('w-full min-w-0 max-w-[288px] text-black-base ring-black-base bg-transparent')}>
              <Link href={`/projects/${show?.data?.funnels[1]?.projectSlug}/onboarding`}>
                {onboardingMifgeTranslations('PrincipalCard.access')}
              </Link>
            </Button>)
            : (<Button onClick={() => handleMifgeProjectCreate('secondProject')} disabled={edit.isLoading} size='large' variant='outlined' className={cn('w-full min-w-0 max-w-[288px] text-black-base ring-black-base bg-transparent')}>
              {onboardingMifgeTranslations('PrincipalCard.import')}
            </Button>)
          }
        </div>
      </div>
    </div>
  )
}
