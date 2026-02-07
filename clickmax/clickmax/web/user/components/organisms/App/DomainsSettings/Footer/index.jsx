'use client'

import { Button } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useSnapshot } from 'valtio'

import { Footer } from '../..'
import { domainStore } from '@/store/ducks/domain'

export default function LocalFooter ({ formKey }) {
  const t = useTranslations('DomainSetting')

  const { edit } = useSnapshot(domainStore)

  return (
    <Footer>
      <Link href='/domains'>
        <Button className="btn-outlined">{t('cancel')}</Button>
      </Link>
      <div className="flex gap-6">
        <Button
          form={formKey}
          type="submit"
          className="btn-primary"
          disabled={!edit.edited}
        >
          {t('save')}
        </Button>
      </div>
    </Footer>
  )
}
