'use client'

import { Button } from '@/components/atoms'
import { templateSelectedStore } from '@/store/ducks/templatePage'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'

import { Footer } from '../..'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'

export default function LocalFooter () {
  const t = useTranslations('TemplatePages')
  const { projectSlug } = useParams()

  const { templateSelected } = useSnapshot(templateSelectedStore)

  return (
    <Footer>
      <Link href={`/projects/${projectSlug}/funnels`}>
        <Button className='btn-outlined'>{t('cancel')}</Button>
      </Link>

      {templateSelected && (
        <div
          className='flex gap-6'
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA de selecionar funnel',
              event_category: 'funnel',
            })
          }}
        >
          <Button className='btn-primary'>{t('save')}</Button>
        </div>
      )}
    </Footer>
  )
}
