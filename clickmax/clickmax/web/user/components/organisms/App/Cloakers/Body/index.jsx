'use client'

import { Skeleton, TooltipIcon } from '@/components/atoms'
import { Card, ElevioModal } from '@/components/molecules'
import { useFormatter, useTranslations } from 'next-intl'
import Table from '../Table'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { cloakerActions } from '@/store/ducks/cloaker'
import { useParams } from 'next/navigation'
import { ElevioCategories, Modals } from '@/constants'
import { NotFound } from '..'
import { globalStore } from '@/store'
import buildPayload from '@/utils/buildPayload'
import { analyticsActions } from '@/store/ducks/analytics'
import { Badge, Icons } from '@clickmax/ui'

export default function Body () {
  const badgeStatus = useTranslations('BadgeStatus')
  const t = useTranslations('Cloakers.Body')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const { projectSlug } = useParams()

  const {
    cloaker: { listAll, refetch },
    cloakerFilterList,
    analytics,
  } = useSnapshot(globalStore)

  useEffect(() => {
    const keys = ['column', 'order', 'status']

    cloakerActions.listAll(
      buildPayload(keys, cloakerFilterList?.filters, {
        projectSlug,
        page: cloakerFilterList.filters.page,
        perPage: cloakerFilterList.filters.perPage,
      })
    )
  }, [
    refetch,
    cloakerFilterList.filters.page,
    cloakerFilterList.filters.perPage,
  ])

  useEffect(() => {
    analyticsActions.resetList({ pages: 'cloakers' })
    analyticsActions.show({ pages: 'cloakers', projectSlug })
  }, [])

  const rows = listAll?.data?.map((cloaker, index) => [
    {
      item: (
        <p
          className="max-w-[200px] truncate"
          data-cy={`cloaker-name-${cloaker.route}`}
        >
          {cloaker.name}
        </p>
      ),
    },
    {
      item: cloaker.active
        ? (
        <Badge colorScheme="blue">{badgeStatus('active')}</Badge>
          )
        : (
        <Badge colorScheme="gray">{badgeStatus('inactive')}</Badge>
          ),
    },
    {
      item: (cloaker.cloakersBlocked || cloaker.cloakersBlocked >= 0) ? cloaker.cloakersBlocked : t('shortly'),
    },
    {
      item: (cloaker.cloakersAllowed || cloaker.cloakersAllowed >= 0) ? cloaker.cloakersAllowed : t('shortly'),
    },
    {
      item: (cloaker.totalCloakersCount || cloaker.totalCloakersCount >= 0) ? cloaker.totalCloakersCount : t('shortly'),
    },
    {
      item: (
        <p className="text-end">
          {formatter.dateTime(new Date(cloaker.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
      ),
    },
  ])

  const options = listAll?.data?.map((cloaker) => {
    const listViewsOption = {
      icon: (
        <TooltipIcon title={t('listViews')}>
          <Icons.List
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: t('listViews'),
      payload: {
        id: Modals.HITLIST_CLOAKER,
        info: {
          projectSlug: cloaker.projectSlug,
          cloakerRoute: cloaker.route,
          name: cloaker.name,
        },
      },
      event_label: 'CTA listViews',
    }

    const settingsOption = {
      icon: (
        <TooltipIcon title={t('setting')}>
          <Icons.Settings
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`cloaker-settings-${cloaker.route}`}
          />
        </TooltipIcon>
      ),
      name: t('setting'),
      link: `/projects/${cloaker.projectSlug}/cloakers/${cloaker.route}`,
      event_label: 'CTA configurações',
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`delete-${cloaker.route}`}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_CLOAKER,
        info: {
          projectSlug: cloaker.projectSlug,
          cloakerRoute: cloaker.route,
          name: cloaker.name,
        },
      },
      divide: true,
      event_label: 'CTA delete',
    }

    const activationOption = cloaker.adPageType &&
      cloaker.neutralPageType && {
      icon: cloaker.active
        ? (
          <TooltipIcon title={t('inactive')}>
            <Icons.Inactive
              width={20}
              height={20}
              className="stroke-primary-800 pointer-events-none"
              data-cy={`inactive-${cloaker.route}`}
            />
          </TooltipIcon>
          )
        : (
          <TooltipIcon title={t('active')}>
            <Icons.Active
              width={20}
              height={20}
              className="stroke-primary-800 pointer-events-none"
              data-cy={`active-${cloaker.route}`}
            />
          </TooltipIcon>
          ),
      name: cloaker.active ? t('inactive') : t('active'),
      payload: {
        id: cloaker.active ? Modals.INACTIVE_CLOAKER : Modals.ACTIVE_CLOAKER,
        info: cloaker,
      },
      event_label: cloaker.active ? 'CTA inativar' : 'CTA Ativar',
    }

    const optionsArray = [listViewsOption, settingsOption, deleteOption]

    if (activationOption) {
      optionsArray.unshift(activationOption)
    }

    return optionsArray
  })

  useEffect(() => {
    if (rows?.length === 0) {
      cloakerActions.setCurrent('all')
    }
  }, [rows])

  return (
    <>
      {listAll.data && listAll.data.length > 0 && (
        <>
          {listAll.firstLoading
            ? (
            <Skeleton.Cards
              repeat={3}
              className="w-full h-[100px] max-w-[462px] rounded-[4px]"
            />
              )
            : (
            <div className="cards-container-cols-3">
              <Card
                title={t('Cards.blockedAccess')}
                value={
                  analytics.cloakers.firstLoading
                    ? (
                    <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                      )
                    : (
                        analytics.cloakers?.data?.cloakersBlocked
                      )
                }
              />
              <Card
                title={t('Cards.accessReleased')}
                value={
                  analytics.cloakers.firstLoading
                    ? (
                    <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                      )
                    : (
                        analytics.cloakers?.data?.cloakersAllowed
                      )
                }
              />
              <Card
                title={t('Cards.totalHits')}
                value={
                  analytics.cloakers.firstLoading
                    ? (
                    <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                      )
                    : (
                        analytics.cloakers?.data?.cloakers
                      )
                }
              />
            </div>
              )}
        </>
      )}

      {listAll.firstLoading
        ? (
        <>
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
        </>
          )
        : (
        <>
          {listAll.data && listAll.data.length > 0
            ? (
            <Table rows={rows} options={options} />
              )
            : (
            <NotFound />
              )}
        </>
          )}
      {listAll.data?.length > 0 && (
        <ElevioModal
          category="Cloakers"
          categoryId={ElevioCategories.CLOAKERS}
        />
      )}
    </>
  )
}
