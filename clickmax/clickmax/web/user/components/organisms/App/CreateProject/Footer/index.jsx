'use client'

import { Button } from '@/components/atoms'
import Link from 'next/link'

import { Footer } from '../..'
import { FormKeys } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { projectStore } from '@/store/ducks/project'

export default function LocalFooter () {
  const t = useTranslations('ProjectCreate')

  const { create } = useSnapshot(projectStore)

  return (
    <Footer className='border-none'>
      <div className='w-full flex justify-end gap-2 items-center mt-2'>
        <Button asChild variant='outlined' size='large' className="min-w-[166px] ring-0 text-primary-800">
          <Link href='/projects'>
            {t('cancel')}
          </Link>
        </Button>
        <Button
          type='submit'
          isLoading={create.isLoading}
          disabled={create.isLoading}
          form={FormKeys.CREATE_PROJECT}

          className="btn-primary min-w-[266px]"
        >
          {t('create')}
        </Button>
      </div>
    </Footer>
  )
}
