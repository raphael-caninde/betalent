'use client'

import { FormKeys } from '@/constants'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Button } from '@clickmax/ui'

export default function TermsAndPoliciesFooter () {
  const t = useTranslations('DomainSetting.Scripts')
  const { domain: { edit: { edited } } } = useSnapshot(globalStore)

  return (
    <div className="flex justify-end">
      <Button
        form={FormKeys.EDIT_DOMAIN_TERMS}
        type="submit"
        disabled={!edited}
        className="h-12 min-w-[288px] text-sm font-semibold"
      >
        {t('create')}
      </Button>
    </div>
  )
}
