'use client'

import { Button, Spinner } from '@/components/atoms'

import { FormKeys } from '@/constants'
import { domainStore } from '@/store/ducks/domain'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'

export default function LocalFooter () {
  const t = useTranslations('BuyDomain')

  const { create } = useSnapshot(domainStore)

  return (
    <div className='w-full flex justify-end mt-8 gap-4'>
      <div className="flex gap-6">
        <Button
          type='submit'
          disabled={create.isLoading}
          className="btn-primary min-w-[266px]"
          form={FormKeys.CREATE_DOMAIN}
        >
            {create.isLoading ? <Spinner className='w-5 h-5' /> : t('buy')}
        </Button>
      </div>
    </div>
  )
}
