'use client'

import { Button } from '@/components/atoms'
import { FormKeys } from '@/constants'
import { funnelStore } from '@/store/ducks/funnel'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Footer } from '../..'

export default function LocalFooter () {
  const t = useTranslations('CreateFunnel.Footer')

  const { projectSlug } = useParams()
  const { create } = useSnapshot(funnelStore)

  return (
    <Footer className="justify-end gap-4">
      <Link
        className="btn btn-outlined"
        href={`/projects/${projectSlug}/funnels`}
      >
        {t('cancel')}
      </Link>

      <Button
        form={FormKeys.CREATE_FUNNEL}
        type="submit"
        className="btn-primary"
        disabled={!create.creating}
      >
        {t('create')}
      </Button>
    </Footer>
  )
}
