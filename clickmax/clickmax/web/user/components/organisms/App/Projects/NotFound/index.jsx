'use client'

import { Icons, Typography } from '@/components/atoms'
import { ElevioModal } from '@/components/molecules'
import { ElevioCategories } from '@/constants'
import { cn } from '@/utils/classnames'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

export default function NotFound () {
  const t = useTranslations('Project.NotFound')

  return (
    <div className='flex items-center w-full h-full'>
      <div className='max-w-[338px] m-auto flex flex-col items-center justify-center'>
        <div className='rounded-[4px] bg-[#FAFAFB]'>
          <Icons.Project width={48} height={48} className='transition-colors stroke-heading' />
        </div>

        <div className='text-center pt-2 pb-6'>
          <Typography.Title className='pb-2 text-heading'>{t('title')}</Typography.Title>
          <Typography.Body className='text-heading'>{t('subtitle')}</Typography.Body>
        </div>

        <Link
          href='/projects/create'
          className={cn(
            'btn',
            'btn-primary flex items-center gap-[14px]'
          )}
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Criar projeto página',
              event_category: 'project',
            })
          }}
        >
          <Icons.Plus
            width={14}
            height={14}
            className="transition-colors stroke-white"
          />
          {t('create')}
        </Link>

        <ElevioModal category="Projetos" categoryId={ElevioCategories.PROJECT} />
      </div>
    </div>
  )
}
