'use client'

import { Button, EmptyBox, Icons, Skeleton, StatisticsBox } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { StatusBadge, TooltipIcon } from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import { Drawers } from '@/constants'
import DeleteModal from './deleteModal'
import Link from 'next/link'
import InfoDrawer from './InfoDrawer'
import EditComissionModal from './EditComissionModal'
import Table from './Table'
import { calculateBadgeType } from '@/utils/calculateBadgeType'
import { modalActions } from '@/store/ducks/modal'
import FiltersDrawer from './FiltersDrawer'

export default function Body () {
  const t = useTranslations('MyAffiliates.Body')
  const tEmpty = useTranslations('MyAffiliates.Empty')
  const format = useFormatter()
  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })
  const { affiliates } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.affiliates.getProjectAffiliations({}, {
      page: 1,
      perPage: 10,
      order: 'asc'
    })
  }, [affiliates.refetch])

  const rows = affiliates.getProjectAffiliations.data?.projectAffiliations?.data
    .map(affiliate => [
      {
        item: (
          <div className="w-full min-w-[350px]">
            <p className="text-sm font-medium text-black-base">{affiliate?.affiliateName}</p>
            <p className="text-sm font-medium text-gray-500">{affiliate?.email}</p>
          </div>
        ),
      },
      {
        item: (
          <p className="text-sm font-medium text-black-base capitalize">
            {affiliate?.projectName}
          </p>
        ),
      },
      {
        item: (
          <StatusBadge status={affiliate.status}>
            {affiliate?.status ? t('active') : t('inactive')}
          </StatusBadge>
        ),
      },
      {
        item: (
          <p className="text-sm font-medium text-black-base">
            {formatter.dateTime(new Date(affiliate.affiliationDate), {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })}
          </p>
        ),
      },
      {
        item: (
          <p className="text-sm font-medium text-black-base">
            {format.number(affiliate?.salesAmount / 100 || 0, {
              style: 'currency',
              currency: 'BRL',
            })}
          </p>
        ),
      },
    ])

  const options = affiliates.getProjectAffiliations.data?.projectAffiliations?.data
    .map((affiliate) => {
      const editOption = {
        icon: (
          <TooltipIcon title="Info">
            <Icons.EyeVisible
              width={20}
              height={20}
              className="stroke-primary-800 pointer-events-none"
            />
          </TooltipIcon>
        ),
        name: 'Info',
        payload: {
          id: Drawers.INFO_COMMISION,
          info: {
            affiliate,
          },
        },
      }

      // const deleteOption = {
      //   icon: (
      //   <TooltipIcon title={t('delete')}>
      //     <Icons.Delete
      //       className="stroke-primary-800 pointer-events-none"
      //       width={20}
      //       height={20}
      //     />
      //   </TooltipIcon>
      //   ),
      //   name: t('delete'),
      //   payload: {
      //     id: Modals.REMOVE_AFFILIATE,
      //     info: {
      //       id: affiliate.id,
      //       name: affiliate?.email,
      //     },
      //   },
      //   divide: true,
      // }

      return [editOption].filter(Boolean)
    })

  return (
    <>
      {affiliates.getProjectAffiliations.firstLoading
        ? (
          <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px]" />
          )
        : (
          <div className='w-full flex flex-col gap-4'>
            <div className='cards-container-cols-3'>
              <StatisticsBox.Assembled
                badgeType={calculateBadgeType(affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.numberOfAffiliates || 0)}
                title={
                  <div className='flex gap-1'>
                    {t('Cards.title1')}
                  </div>
                }
                value={affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.numberOfAffiliates || 0}
              />
              <StatisticsBox.Assembled
                badgeType={calculateBadgeType(affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.salesAmount || 0)}
                title={
                  <div className='flex gap-1'>
                    {t('Cards.title2')}
                  </div>
                }
                value={format.number((affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.salesAmount / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}
              />
              <StatisticsBox.Assembled
                badgeType={calculateBadgeType(affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.commissionsPaidValue || 0)}
                title={
                  <div className='flex gap-1'>
                    {t('Cards.title3')}
                  </div>
                }
                value={format.number((affiliates.getProjectAffiliations.data?.globalAffiliationsInfo?.commissionsPaidValue / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}
              />
            </div>
            <div className="cm-box h-auto px-0">
              <div className="border-b pb-5 px-5">
                <p className="text-lg font-semibold text-black-base">
                  {t('yourAffiliates')}
                </p>
              </div>
              <div className="border-b py-5 px-5 justify-end flex items-center">
                <Button
                  type='button'
                  onClick={() => modalActions.open({ id: Drawers.AFFILIATES_FILTERS })}
                  className={'flex h-10 w-auto py-[10px] px-[14px] items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white shadow-box-shadow'}
                >
                  <Icons.Filters width={20} height={20} className='stroke-black-base' />
                  <span className='text-black-base text-sm font-semibold leading-[120%]'>
                    {t('Filter.placeholder')}
                  </span>
                </Button>
              </div>

              {
                affiliates.getProjectAffiliations.data?.projectAffiliations?.data && affiliates.getProjectAffiliations.data?.projectAffiliations?.data.length > 0
                  ? (

                    <Table rows={rows} options={options} />
                    )
                  : (
                    <EmptyBox.Box
                      title={tEmpty('title')}
                      subtitle={
                        <span className="flex max-w-[562px]">{tEmpty('subTitle')}</span>
                      }
                      button={
                        <Button size="large" className="min-w-[150px]" asChild>
                          <Link href={'/projects'}>{tEmpty('button')}</Link>
                        </Button>
                      }
                    />
                    )
              }
            </div>
          </div>
          )}
      <DeleteModal />
      <InfoDrawer />
      <EditComissionModal />
      <FiltersDrawer />
    </>
  )
}
