'use client'

import { useParams, useRouter } from 'next/navigation'
import { Button, Spinner } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import Image from 'next/image'

import { globalActions, globalStore } from '@/store'
import { Footer } from '@/components/organisms/Auth'
import { Icons } from '@/components/atoms'
import LoginForm from './LoginForm'

function InvalidLink () {
  const router = useRouter()
  const t = useTranslations('ImportWorkflow.InvalidLink')

  return (
    <>
      <div className="flex-1 bg-[#1B0570] relative overflow-hidden h-screen">
        <Image
          className="absolute bottom-[43px] left-1/2 -translate-x-1/2 z-[1]"
          src="/images/import-workflow.webp"
          width={959.86}
          height={405.99}
        />
        <div className="w-[645px] h-[104px] opacity-40 bg-lime-300 rounded-full blur-[120px] absolute -top-[69px] left-1/2 -translate-x-1/2 z-0" />
        <div className="w-[838px] h-[239px] opacity-40 bg-lime-300 rounded-full blur-[120px] absolute -bottom-[197px] left-1/2 -translate-x-1/2 z-0" />

        <div className="flex flex-col mt-[114px] ml-[65px] z-[1]">
          <h1 className="text-slate-100 text-[40px] font-semibold leading-[48px] mb-10">
            {t('title')}
          </h1>

          <p className="text-slate-100 text-lg font-semibold leading-snug max-w-[55ch] w-full">
            {t('description')}
          </p>
        </div>
      </div>

      <div className="flex justify-center mt-12 mb-[27px] max-w-[653px] w-full max-h-screen h-auto">
        <div className="flex flex-col items-center">
          <Icons.Clickmax width={122} height={28} className="mb-[59px] min-h-[28px] w-auto" />

          <div className="w-full mb-[64px] h-full flex flex-col gap-6 items-center justify-center">
            <Button
              className="w-full max-w-full flex justify-center py-[14px] min-h-[48px] text-sm"
              onClick={() => {
                router.push('/login')
              }}
            >
              {t('back')}
            </Button>
          </div>

          <Footer className="lg:mt-auto" />
        </div>
      </div>
    </>
  )
}

export default function NotLoggedView () {
  const { token } = useParams()
  const t = useTranslations('ImportWorkflow')

  const { shareWorkflow: { verify: { data, isError } } } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.shareWorkflow.verifyShareId(token)
  }, [])

  if (isError) return <InvalidLink />

  if (!data) {
    return (
      <div className='fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100'>
        <Spinner />
      </div>
    )
  }

  return (
    <>
      <div className="flex-1 bg-[#1B0570] relative overflow-hidden h-screen">
        <Image
          className="absolute bottom-[43px] left-1/2 -translate-x-1/2 z-[1]"
          src="/images/import-workflow.webp"
          width={959.86}
          height={405.99}
        />
        <div className="w-[645px] h-[104px] opacity-40 bg-lime-300 rounded-full blur-[120px] absolute -top-[69px] left-1/2 -translate-x-1/2 z-0" />
        <div className="w-[838px] h-[239px] opacity-40 bg-lime-300 rounded-full blur-[120px] absolute -bottom-[197px] left-1/2 -translate-x-1/2 z-0" />

        <div className="flex flex-col mt-[114px] ml-[65px] z-[1]">
          <h1 className="text-slate-100 text-[40px] font-semibold leading-[48px] mb-10 max-w-[15ch] w-full">
            {t.rich('title', {
              tag: value => <span className="text-lime-300">{value}</span>
            })}
          </h1>

          <p className="text-slate-100 text-lg font-semibold leading-snug max-w-[55ch] w-full mt-6">
            {t('description1')}
          </p>
          <p className="text-slate-100 text-lg font-semibold leading-snug max-w-[55ch] w-full mt-6">
            {t('description2')}
          </p>
        </div>
      </div>

      <div className="flex justify-center mt-12 mb-[27px] max-w-[653px] w-full max-h-screen h-auto">
        <div className="flex flex-col items-center">
          <Icons.Clickmax width={122} height={28} className="mb-[59px] min-h-[28px] w-auto" />

          <div className="w-full mb-[64px] h-full">
            <LoginForm />
          </div>

          <Footer className="lg:mt-auto" />
        </div>
      </div>
    </>
  )
}
