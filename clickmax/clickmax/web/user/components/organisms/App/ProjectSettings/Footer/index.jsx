'use client'

import { Button, Icons, Spinner } from '@/components/atoms'
import { useTranslations, useFormatter, useNow } from 'next-intl'
import Link from 'next/link'
import { useSnapshot } from 'valtio'

import { projectActions, projectStore } from '@/store/ducks/project'
import { useEffect } from 'react'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import DeleteModal from '../DeleteModal'
import InactiveModal from '../InactiveModal'

export default function LocalFooter ({ formKey, slug }) {
  const t = useTranslations('ProjectSetting')

  const {
    edit: { isLoading, edited },
    show: { data },
  } = useSnapshot(projectStore)
  const now = useNow()
  const dateTime = new Date(data?.updatedAt)
  const formatter = useFormatter({
    format: 'dd/MM/yyyy H-m-s',
  })

  useEffect(() => {
    projectActions.show({ projectSlug: slug })
  }, [slug])

  return (
    <div className='w-full flex justify-between gap-2 items-center'>
      {isLoading
        ? (
          <div className="flex gap-2 items-center">
            <Spinner className="h-4 w-4" />
            <p className="text-slate-500 text-sm font-medium leading-snug">
              {t('saving')}
            </p>
          </div>
          )
        : (
          <div>
            {edited
              ? (
                <div className="flex gap-2 items-center">
                  <Icons.ExclamationCircle
                    width={26}
                    height={26}
                    className="fill-slate-300 stroke-white"
                  />
                  <p className="text-slate-500 text-sm font-medium leading-snug">
                    {t('notSave')}
                  </p>
                </div>
                )
              : (
                <div className=" flex items-center gap-2">
                  <Icons.CheckCircleStroke
                    width={26}
                    height={26}
                    className="fill-success-max"
                  />
                  <p className="text-text-lighter text-sm font-medium">
                    {formatter.relativeTime(new Date(dateTime), now)}
                  </p>
                </div>
                )}
          </div>
          )}

      <div className="flex gap-6">
        <Button type='button' onClick={() => modalActions.open({ id: Modals.DELETE_PROJECT, info: { name: data?.name, slug: data?.slug } })} className='btn-red max-w-[288px] text-sm py-3.5'>{t('remove')}</Button>
        <Link href={'/projects'}>
          <Button className="btn-outlined min-w-[266px]">{t('cancel')}</Button>
        </Link>
        <Button
          form={formKey}
          type="submit"
          className="btn-primary min-w-[266px]"
          disabled={!edited}
        >
          {t('save')}
        </Button>
      </div>
      <DeleteModal />
      <InactiveModal />
    </div>
  )
}
