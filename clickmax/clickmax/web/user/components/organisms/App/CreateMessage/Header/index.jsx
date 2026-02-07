'use client'

import { useTranslations } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Icons } from '@/components/atoms'
import { Header } from '../..'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { Modals } from '@/constants'
import { globalActions } from '@/store'
import InstanceRequiredModal from '@/components/molecules/InstanceRequiredModal'

export default function MessageHeader () {
  const t = useTranslations('CreateMessage.Header')
  const { projectSlug } = useParams()
  const router = useRouter()

  const navigate = path => router.push(`/projects/${projectSlug}/automations/messages/${path}`)

  async function handleSelectWhatsapp () {
    const { isSuccess, response } = await whatsAppMessageActions.listInstances()

    if (!isSuccess || !response?.length) {
      return globalActions.modal.open({ id: Modals.INSTANCE_REQUIRED_MODAL })
    }

    navigate('whatsapp/settings')
  }

  const handleSelectEmail = () => navigate('email/settings')

  return (
    <div className='w-full'>
      <Header
        title={t('title')}
        navigation={
          <Link href={`/projects/${projectSlug}/automations`}>
            {t('back')}
          </Link>
        }
      />

      <p className='text-[25px] font-semibold text-black-base'>{t('messageZero')}</p>
      <div className='w-full flex flex-wrap gap-8 pt-8'>
      <div className="w-full max-w-[304px] min-h-[340px] bg-gray-100 rounded-2xl p-6 flex flex-col justify-between opacity-60">
        <div className="w-full flex flex-col gap-4">
          <div className="w-full flex gap-[14px]">
            <Icons.TelegramRounded width={24} height={24} className="text-gray-400" />
          </div>
          <p className="text-lg font-semibold text-gray-500">
            {t('Telegram.title')}
          </p>
        </div>
        <div className="w-full flex flex-col gap-7 items-start">
          <p className="text-sm font-semibold text-gray-500">
            {t('Telegram.description')}
          </p>
          <button
            disabled
            className="rounded-full bg-gray-200 text-gray-500 px-10 py-3 flex items-center justify-center border-2 border-gray-300 text-xs font-medium disabled:cursor-not-allowed disabled:bg-gray-200"
          >
            {t('select')}
          </button>
        </div>
      </div>

        <div className='w-full max-w-[304px] min-h-[340px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
          <div className='w-full flex flex-col gap-4'>
            <div className='w-full flex gap-[14px]'>
              <Icons.WhatsappRounded width={24} height={24} />
            </div>
            <p className='text-lg font-semibold text-black-base'>
              {t('Whatsapp.title')}
            </p>
          </div>
          <div className='w-full flex flex-col gap-7 items-start'>
            <p className='text-sm font-semibold text-black-base'>
              {t('Whatsapp.description')}
            </p>
            <button
              className="rounded-full bg-white text-black px-10 py-3 flex items-center justify-center border-2 border-black text-xs font-medium"
              onClick={handleSelectWhatsapp}
            >
              {t('select')}
            </button>
          </div>
        </div>

        <div className='w-full max-w-[304px] min-h-[340px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
          <div className='w-full flex flex-col gap-4'>
            <div className='w-full flex gap-[14px]'>
              <Icons.EmailRounded width={24} height={24} />
            </div>
            <p className='text-lg font-semibold text-black-base'>
              {t('Email.title')}
            </p>
          </div>
          <div className='w-full flex flex-col gap-7 items-start'>
            <p className='text-sm font-semibold text-black-base'>
              {t('Email.description')}
            </p>
            <button
              className="rounded-full bg-white text-black px-10 py-3 flex items-center justify-center border-2 border-black text-xs font-medium"
              onClick={handleSelectEmail}
            >
              {t('select')}
            </button>
          </div>
        </div>
      </div>
      <InstanceRequiredModal />
    </div>
  )
}
