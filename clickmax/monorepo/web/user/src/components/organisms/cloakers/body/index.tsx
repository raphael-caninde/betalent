import { Badge, Icons } from '@clickmax/ui'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Skeleton from '@/components/atoms/skeleton'
import TooltipIcon from '@/components/atoms/tooltip-icon'
import Card from '@/components/molecules/card'
import ElevioButton from '@/components/molecules/elevio-button'
import useRouterHook from '@/hook/use-router'
import { useShowAnalyticsQuery } from '@/services/analytics/use-analytics-query'
import type { CloakersListRequest } from '@/services/cloakers/cloakers-contracts'
import { useCloakerQuery } from '@/services/cloakers/use-cloaker-query'
import { cloakerFiltersActions, cloakerFiltersStore } from '@/store/ducks/cloaker-filters'
import {
  openActiveCloakerModal,
  openDeleteCloakerModal,
  openHitListCloakerModal,
  openInactiveCloakerModal,
} from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'
import NotFound from '../not-found'
import Table from '../table'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Cloakers.Body', { returnObjects: true })
  const badgeStatus = translations('BadgeStatus', { returnObjects: true })

  const { projectSlug, orgSlug } = useRouterHook()

  const keys = ['column', 'order', 'status']

  const {
    cloakerFiltersList: { filters },
  } = useSnapshot(cloakerFiltersStore)

  const { data: cloakersData, isPending } = useCloakerQuery({
    page: filters.page,
    perPage: filters.perPage,
    projectSlug,
    ...buildPayload(keys, filters),
  } as CloakersListRequest)

  const { data: analytics, isLoading: isLoadingAnalytics } = useShowAnalyticsQuery({
    pages: 'cloakers',
    projectSlug,
  })

  const rows = cloakersData?.data?.map((cloaker) => [
    {
      item: (
        <p className="max-w-[200px] truncate" data-cy={`cloaker-name-${cloaker.route}`}>
          {cloaker.name}
        </p>
      ),
    },
    {
      item: cloaker.active ? (
        <Badge colorScheme="blue">{badgeStatus.active}</Badge>
      ) : (
        <Badge colorScheme="gray">{badgeStatus.inactive}</Badge>
      ),
    },
    {
      item: <p>{cloaker.cloakersBlocked ?? t.shortly}</p>,
    },
    {
      item: <p>{cloaker.cloakersAllowed ?? t.shortly}</p>,
    },
    {
      item: <p>{cloaker.totalCloakersCount ?? t.shortly}</p>,
    },
    {
      item: <p className="text-end">{format(cloaker?.createdAt ?? new Date(), 'dd/MM/yyyy')}</p>,
    },
  ])

  const options = cloakersData?.data?.map((cloaker) => {
    const listViewsOption = {
      icon: (
        <TooltipIcon title={t.listViews}>
          <Icons.List width={20} height={20} className="pointer-events-none stroke-primary-800" />
        </TooltipIcon>
      ),
      name: t.listViews,
      onClick: () => void openHitListCloakerModal(cloaker),
      event_label: 'CTA listViews',
    }

    const settingsOption = {
      icon: (
        <TooltipIcon title={t.setting}>
          <Icons.Settings
            width={20}
            height={20}
            className="pointer-events-none stroke-primary-800"
            data-cy={`cloaker-settings-${cloaker.route}`}
          />
        </TooltipIcon>
      ),
      name: t.setting,
      link: `/${orgSlug}/settings/cloakers/edit/${cloaker.route}`,
      event_label: 'CTA configurações',
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t.delete}>
          <Icons.Delete
            className="pointer-events-none stroke-primary-800"
            width={20}
            height={20}
            data-cy={`delete-${cloaker.route}`}
          />
        </TooltipIcon>
      ),
      name: t.delete,
      onClick: () => void openDeleteCloakerModal(cloaker),
      divide: true,
      event_label: 'CTA delete',
    }

    const activationOption = cloaker.adPageType &&
      cloaker.neutralPageType && {
        icon: cloaker.active ? (
          <TooltipIcon title={t.inactive}>
            <Icons.Inactive
              width={20}
              height={20}
              className="pointer-events-none stroke-primary-800"
              data-cy={`inactive-${cloaker.route}`}
            />
          </TooltipIcon>
        ) : (
          <TooltipIcon title={t.active}>
            <Icons.Active
              width={20}
              height={20}
              className="pointer-events-none stroke-primary-800"
              data-cy={`active-${cloaker.route}`}
            />
          </TooltipIcon>
        ),
        name: cloaker.active ? t.inactive : t.active,
        onClick: cloaker.active
          ? () => void openInactiveCloakerModal(cloaker)
          : () => void openActiveCloakerModal(cloaker),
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
      cloakerFiltersActions.setCurrent('all')
    }
  }, [rows])

  return (
    <>
      {cloakersData &&
        cloakersData.data?.length > 0 &&
        (isPending ? (
          <Skeleton.Cards repeat={3} className="h-[100px] w-full max-w-[462px] rounded-[4px]" />
        ) : (
          <div className="cards-container-cols-3">
            <Card
              title={t.Cards.blockedAccess}
              value={
                isLoadingAnalytics ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                ) : (
                  analytics?.absolutes?.cloakersBlocked
                )
              }
            />
            <Card
              title={t.Cards.accessReleased}
              value={
                isLoadingAnalytics ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                ) : (
                  analytics?.absolutes?.cloakersAllowed
                )
              }
            />
            <Card
              title={t.Cards.totalHits}
              value={
                isLoadingAnalytics ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                ) : (
                  analytics?.absolutes?.cloakers
                )
              }
            />
          </div>
        ))}

      {isPending ? (
        <Skeleton.Table className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
      ) : cloakersData && cloakersData?.data?.length > 0 ? (
        <Table rows={rows} options={options} />
      ) : (
        <NotFound />
      )}
      {cloakersData && cloakersData?.data?.length > 0 && <ElevioButton category="Cloakers" />}
    </>
  )
}
