'use client'

import { Button } from '@/components/atoms'
import { FormKeys } from '@/constants'
import { pageStore } from '@/store/ducks/page'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'

import { Footer } from '../..'
import { useRouter } from '@/hooks'

export default function LocalFooter () {
  const t = useTranslations('PagesProperties')
  const { projectSlug } = useParams()

  const { edit } = useSnapshot(pageStore)

  const { isPageSettingsSEO, isPageSettingsScript } = useRouter()

  return (
    <Footer>
      <Link href={`/projects/${projectSlug}/pages`}>
        <Button
          className="btn-outlined"
        >
          {t('cancel')}
        </Button>
      </Link>

      {(!isPageSettingsSEO && !isPageSettingsScript) && (
        <div className="flex gap-6">
          <Button form={FormKeys.EDIT_PAGE} disabled={!edit.edited} type='submit' className="btn-primary">{t('save')}</Button>
        </div>
      )}

      {isPageSettingsSEO && (
        <div className="flex gap-6">
          <Button form={FormKeys.EDIT_PAGE_SEO} disabled={!edit.editedSeo} type='submit' className="btn-primary">{t('save')}</Button>
        </div>
      )}

      {(isPageSettingsScript) && (
        <div className="flex gap-6">
          <Button form={FormKeys.EDIT_PAGE_SCRIPT} disabled={!edit.editedScript} type='submit' className="btn-primary">{t('save')}</Button>
        </div>
      )}
    </Footer>
  )
}
