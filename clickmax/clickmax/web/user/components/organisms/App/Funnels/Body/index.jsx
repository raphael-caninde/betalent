'use client'

import { Tooltip, Skeleton, TooltipIcon, Button, Icons as IconsAtoms } from '@/components/atoms'
import { Card, ElevioModal } from '@/components/molecules'
import Table from '../Table'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { funnelActions } from '@/store/ducks/funnel'
import { useParams } from 'next/navigation'
import { ElevioCategories, Modals, ShareFunnelSteps } from '@/constants'
import { NotFound, ShareModal } from '..'
import { globalActions, globalStore } from '@/store'
import { useFormatter, useTranslations } from 'next-intl'
import buildPayload from '@/utils/buildPayload'
import { funnelFiltersActions } from '@/store/ducks/funnelFilters'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { analyticsActions } from '@/store/ducks/analytics'
import { Badge, Icons } from '@clickmax/ui'

export default function Body () {
  const badgeStatus = useTranslations('BadgeStatus')
  const t = useTranslations('Funnels.Body')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const { projectSlug } = useParams()

  const {
    funnel: { listAll, refetch },
    funnelFilters,
    analytics,
    user: { access },
  } = useSnapshot(globalStore)

  useEffect(() => {
    funnelFiltersActions.reset()
    funnelActions.getFunnelsFilters({ projectSlug })

    analyticsActions.resetList({ pages: 'funnels' })
    analyticsActions.show({ pages: 'funnels', projectSlug })
  }, [])

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    funnelActions.listAll(
      buildPayload(keys, funnelFilters?.filters, {
        projectSlug,
        page: funnelFilters.filters.page,
        perPage: funnelFilters.filters.perPage,
      })
    )
  }, [refetch, funnelFilters.filters.page, funnelFilters.filters.perPage])

  const [tooltipStatesImport, setTooltipStatesImport] = useState({})

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const rows = listAll?.data?.map((funnel, index) => [
    {
      item: (
        <div className="w-full min-w-[212px] truncate">
          <div className="flex gap-2">
            <p
              className="text-sm leading-6 font-medium max-w-[212px] truncate capitalize"
              data-cy={`funnel-name-${funnel.path}`}
            >
              {funnel.name}
            </p>
            {funnel.originalId && (
              <Tooltip
                message={`${t('importFunnel')} ${funnel.sharedInfo.originalOwnerName
                } ${formatter.dateTime(new Date(funnel.createdAt), {
                  year: 'numeric',
                  month: 'numeric',
                  day: 'numeric',
                })}`}
                side="right"
                open={tooltipStatesImport[index] || false}
              >
                <IconsAtoms.Cloud
                  className="stroke-primary-800"
                  onMouseEnter={() =>
                    setTooltipStatesImport(prevState => ({
                      ...prevState,
                      [index]: true,
                    }))
                  }
                  onMouseLeave={() =>
                    setTooltipStatesImport(prevState => ({
                      ...prevState,
                      [index]: false,
                    }))
                  }
                />
              </Tooltip>
            )}
          </div>
        </div>
      ),
    },
    {
      item: funnel.active
        ? (
        <Badge colorScheme="blue">{badgeStatus('active')}</Badge>
          )
        : (
        <Badge colorScheme="gray">{badgeStatus('inactive')}</Badge>
          ),
    },
    {
      item: (
      <div className="flex items-center gap-2 max-w-[275px]">
        <Tooltip
          message={t('copyLink')}
          side="bottom"
          open={openTooltip[index] || false}
        >
          <Button
            className="btn btn-outlined-primary !border-0 flex gap-2 p-0"
            onClick={() => handleTooltipCopy(`https://${funnel.url}`, index)}
          >
            <Icons.Copy className="stroke-primary-800" />
          </Button>
        </Tooltip>
        <a
          className="text-primary-800 text-left block max-w-[200px] truncate"
          href={`https://${funnel.url}`}
          target="_blank"
          rel="noreferrer"
        >
          {funnel.url}
        </a>
      </div>
      ),
    },
    {
      item: <p className="text-end">{funnel.pageCount}</p>,
    },
    {
      item: <p className="text-end">{funnel.uniquePageViewCount}</p>,
    },
    {
      item: <p className="text-end">{funnel.pageViewCount}</p>,
    },
  ])

  const options = listAll?.data?.map((funnel) => {
    const duplicateOption = {
      icon: (
        <TooltipIcon title={t('duplicate')}>
          <Icons.Duplicate
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`funnel-duplicate-${funnel.slug}`}
          />
        </TooltipIcon>
      ),
      name: t('duplicate'),
      payload: {
        id: Modals.DUPLICATE_FUNNEL,
        info: { funnel },
      },
    }

    const editOption = {
      icon: (
        <TooltipIcon title="Editor">
          <Icons.Edit
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: 'Editor',
      link: `/projects/${funnel.projectSlug}/funnels/${funnel.path}/editor`,
    }

    const statusOption = {
      icon: funnel.active
        ? (
        <TooltipIcon title={t('inactive')}>
          <Icons.Inactive
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`funnel-inactive-${funnel.path}`}
          />
        </TooltipIcon>
          )
        : (
        <TooltipIcon title={t('active')}>
          <Icons.Active
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`funnel-active-${funnel.path}`}
          />
        </TooltipIcon>
          ),
      name: funnel.active ? t('inactive') : t('active'),
      payload: {
        id: funnel.active ? Modals.INACTIVE_FUNNEL : Modals.ACTIVE_FUNNEL,
        info: funnel,
      },
    }

    const settingsOption = {
      icon: (
        <TooltipIcon title={t('settings')}>
          <Icons.Settings
            height={20}
            width={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`funnel-edit-${funnel.path}`}
          />
        </TooltipIcon>
      ),
      name: t('settings'),
      link: `/projects/${funnel.projectSlug}/funnels/${funnel.path}`,
    }

    const shareOption = (access?.features?.funnel_share || access?.legacy) && {
      icon: (
        <TooltipIcon title={t('share')}>
          <Icons.Share
            height={20}
            width={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`funnel-share-${funnel.path}`}
          />
        </TooltipIcon>
      ),
      name: t('share'),
      onClick: async () => {
        if (funnel.token) {
          globalActions.shareFunnel.setStep(ShareFunnelSteps.COPY_LINK)
          globalActions.modal.open({
            id: Modals.SHARE_FUNNEL,
            info: funnel.path,
          })
          return
        }

        const { isSuccess, error } =
          await globalActions.shareFunnel.generateLink({
            projectSlug,
            funnelPath: funnel.path,
          })

        if (isSuccess) {
          globalActions.modal.open({
            id: Modals.SHARE_FUNNEL,
            info: funnel.path,
          })

          return
        }
        globalActions.toast.open({
          type: 'error',
          description: getMessage(error?.code, error?.field),
        })
      },
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`funnel-remove-${funnel.path}`}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_FUNNEL,
        info: {
          projectSlug: funnel.projectSlug,
          funnelPath: funnel.path,
          funnelName: funnel.name,
        },
      },
      divide: true,
    }

    return [
      duplicateOption,
      editOption,
      statusOption,
      settingsOption,
      shareOption,
      deleteOption,
    ].filter(Boolean)
  })

  useEffect(() => {
    if (rows?.length === 0) {
      funnelActions.setCurrent('all')
    }
  }, [rows])

  return (
    <>
      {listAll.data &&
        listAll.data.length > 0 &&
        (listAll.firstLoading
          ? (
          <Skeleton.Cards
            repeat={3}
            className="w-full h-[118px] max-w-[462px] rounded-[4px]"
          />
            )
          : (
          <div className="cards-container-cols-3">
            <Card
              title={t('uniqueVisitors')}
              value={
                analytics.funnels.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.funnels?.data?.uniqueViews
                    )
              }
            />
            <Card
              title={t('sales')}
              value={
                analytics.funnels.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.funnels?.data?.sales
                    )
              }
            />
            <Card
              title={t('billing')}
              value={
                analytics.funnels.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.funnels?.data?.revenue
                    )
              }
            />
          </div>
            ))}

      {listAll.firstLoading
        ? (
        <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          )
        : listAll.data && listAll.data.length > 0
          ? (
        <Table rows={rows} options={options} />
            )
          : (
        <NotFound />
            )}

      {listAll.data?.length > 0 && (
        <ElevioModal category="Funil" categoryId={ElevioCategories.FUNNEL} />
      )}

      <ShareModal />
    </>
  )
}
