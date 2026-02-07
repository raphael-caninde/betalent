'use client'

import { FormKeys } from '@/constants'
import { globalStore } from '@/store'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

export default function ScriptsFooter () {
  const t = useTranslations('DomainSetting.Scripts')
  const { domain: { edit: { edited } } } = useSnapshot(globalStore)

  return (
    <div className="flex justify-end pb-6 px-6 gap-8">
      <Button
        form={FormKeys.EDIT_DOMAIN_SCRIPT}
        type="submit"
        disabled={!edited}
        className="h-12 min-w-[288px] text-sm font-semibold"
      >
        {t('create')}
      </Button>
    </div>
  )
}
