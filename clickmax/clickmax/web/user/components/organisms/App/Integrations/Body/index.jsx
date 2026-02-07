'use client'
import { ElevioModal } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Skeleton, Switch, Tooltip } from '@/components/atoms'
import { useEffect } from 'react'
import { ElevioCategories, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { ActiveModal, DeleteModal, InactiveModal, NotFound } from '..'
import { webhookPlatforms, webhookPlatformsOutgoings } from '@clickmax/config'
import { parseArrayToNameAndValue } from '@/utils/parsers'
import { globalStore } from '@/store'
import buildPayload from '@/utils/buildPayload'
import { Icons } from '@clickmax/ui'
import { findCheckoutLogo } from '@/utils/findCheckoutLogo'
import { cn } from '@/utils/classnames'
import { modalActions } from '@/store/ducks/modal'
import Link from 'next/link'
import { integrationActions } from '@/store/ducks/integration'
import { useCopyToClipboard } from '@/hooks'

export default function Body () {
  const w = useTranslations('IntegrationEvents')
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const plataformsIn = parseArrayToNameAndValue(
    Object.entries(webhookPlatforms)
  )

  const plataformsOut = parseArrayToNameAndValue(
    Object.entries(webhookPlatformsOutgoings)
  )

  const t = useTranslations('Integrations.Body')

  const {
    integration: { listAll, refetch },
    webhookFilters,
  } = useSnapshot(globalStore)

  useEffect(() => {
    const keys = ['column', 'order', 'type', 'platform', 'status']

    integrationActions.listAll(
      buildPayload(keys, webhookFilters?.filters, {
        page: webhookFilters.filters.page,
        perPage: webhookFilters.filters.perPage,
      })
    )
  }, [refetch, webhookFilters.filters.page, webhookFilters.filters.perPage])

  return (
    <>
      {listAll.firstLoading
        ? (
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          )
        : listAll.data && listAll.data.length > 0
          ? (
            <div className='w-full flex flex-wrap gap-6'>
              {
                listAll.data?.map((integration, index) => (
                  <div key={index} className='w-full max-w-[408px] bg-white rounded-2xl flex flex-col gap-10 p-6 group/item hover:ring-1 hover:ring-gray-200 transition-all duration-300'>
                    <div className='w-full flex justify-between items-center'>
                      <div className='flex items-center gap-4'>
                        {findCheckoutLogo(integration.platform)}
                        <p className='text-base font-semibold text-black-base capitalize'>{integration.type === 'in'
                          ? plataformsIn.find(obj => obj.value === integration.platform).name
                          : plataformsOut.find(obj => obj.value === integration.platform).name}</p>
                      </div>
                      <Icons.Delete
                        onClick={() => modalActions.open({
                          id: Modals.DELETE_WEBHOOK,
                          info: {
                            integrationId: integration.id,
                            type: integration.type,
                            name: integration.name,
                          }
                        })}
                        className="stroke-gray-500 cursor-pointer invisible transition-all duration-300 group-hover/item:visible group-hover/item:animate-fade-in"
                        width={24}
                        height={24}
                      />
                    </div>
                    <div className='w-full flex flex-col gap-5'>
                      <p className='text-lg font-semibold text-black-base leading-none capitalize'>
                        {integration.platform === 'circle' && (
                          <>
                            Comunidade {'>'} {' '}
                          </>
                        )}
                        {integration.name}
                      </p>
                      <div className="flex justify-between items-center text-primary-800 font-medium w-full text-xs bg-gray-100 rounded-full px-4 py-3 leading-none">
                        <p className='truncate max-w-[290px]'>
                          {integration.url}
                        </p>
                        <Tooltip message="Copiado" side="bottom" open={openTooltip[index] || false}>
                          <Icons.Copy
                            width={24}
                            height={24}
                            className="stroke-primary-800 cursor-pointer"
                            onClick={() => handleTooltipCopy(integration.url, index)}
                          />
                        </Tooltip>
                      </div>
                    </div>
                    <div className='w-full flex flex-col gap-5'>
                      <div className='w-full flex justify-between items-center'>
                        <div className='w-full flex max-w-[150px] justify-between items-center'>
                          <p className='text-xs font-medium text-gray-600'>{w('type')}</p>
                          <p className='text-sm font-semibold text-black-base'>{integration.type === 'in' ? t('input') : t('output')}</p>
                        </div>
                      </div>
                      <hr />
                      <div className='w-full flex justify-between items-center'>
                        <div className='w-full flex max-w-[150px] justify-between items-center'>
                          <p className='text-xs font-medium text-gray-600'>{w('requests')}</p>
                          <p className='text-sm font-semibold text-black-base'>{integration.requestCount}</p>
                        </div>
                        <Link href={`/integrations/${integration.id}?type=${integration.type}`}>
                          <p className='text-xs font-semibold text-primary-800'>
                            {w('viewRequests')}
                          </p>
                        </Link>
                      </div>
                      <hr />
                      <div className='w-full flex justify-between items-center'>
                        <div className='w-full flex max-w-[150px] justify-between items-center'>
                          <p className='text-xs font-medium text-gray-600'>Status</p>
                          <p className={cn('text-sm font-semibold', integration.active ? 'text-[#3A9020]' : 'text-red-400')}>{integration.active ? t('active') : t('inactive')}</p>
                        </div>
                        <Switch
                          enabled={integration?.active}
                          onChange={() => modalActions.open({
                            id: integration.active ? Modals.INACTIVE_WEBHOOK : Modals.ACTIVE_WEBHOOK,
                            info: integration,
                          })}
                        />
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
            )
          : (
            <NotFound />
            )}

      {listAll.data?.length > 0 && (
        <ElevioModal
          category="Integrações"
          categoryId={ElevioCategories.WEBHOOK}
        />
      )}

      <DeleteModal />
      <ActiveModal />
      <InactiveModal />
    </>
  )
}
