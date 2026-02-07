/* eslint-disable react/no-unknown-property */

import { Typography } from '@/components/atoms'
import { Migration } from '@/components/organisms/Auth'
import { Sizes } from '@/constants'
import { useTranslations } from 'next-intl'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Migration.titlePage
  }
}

export default function MigrationPage () {
  const t = useTranslations('Migration')

  return (
    <main className="w-full h-screen max-w-[740px] pt-[80px] pb-4 px-5 m-auto flex flex-col justify-between">
      <div className='content flex flex-col gap-10 mb-6'>
        <div className='flex flex-col gap-6'>
          <Typography.Title className='text-start'>{t('title')}</Typography.Title>
          <Typography.Subtitle size={Sizes.BASE} className='text-start'>{t('subtitle')}</Typography.Subtitle>
          <Typography.Subtitle size={Sizes.BASE} className='text-start'>{t('message')}</Typography.Subtitle>
        </div>

        <iframe id="panda-9c6f0bf3-f19a-44fd-bc16-08096812a6b2" src="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=9c6f0bf3-f19a-44fd-bc16-08096812a6b2" style={{ border: 'none', width: '100%' }} allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture" allowFullScreen height="360" fetchPriority="high" />

        <Migration.ActionButtons />
      </div>

      <Migration.Footer />
    </main>
  )
}
