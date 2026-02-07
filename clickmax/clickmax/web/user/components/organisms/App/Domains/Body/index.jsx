'use client'

import { Button, Skeleton, Tooltip, TooltipIcon } from '@/components/atoms'
import Table from '../Table'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { domainActions } from '@/store/ducks/domain'
import { globalStore } from '@/store'
import { ElevioModal } from '@/components/molecules'
import buildPayload from '@/utils/buildPayload'
import { ElevioCategories } from '@/constants'
import { Domains } from '../..'
import { Badge, Icons } from '@clickmax/ui'
import { useCopyToClipboard } from '@/hooks'

export default function Body () {
  const t = useTranslations('Domains.Table')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const {
    domain: { listAll, refetch },
    domainFilters,
  } = useSnapshot(globalStore)

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    domainActions.listAll(
      buildPayload(keys, domainFilters?.filters, {
        page: domainFilters.filters.page,
        perPage: domainFilters.filters.perPage,
      })
    )
  }, [refetch, domainFilters.filters.page, domainFilters.filters.perPage])

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const rows = listAll.data?.map((domain, index) => [
    {
      item: (
        <div className="flex items-center gap-2">
          <Tooltip
            message={t('link')}
            side="bottom"
            open={openTooltip[index] || false}
          >
            <Button
              className="btn btn-outlined-primary !border-0 flex gap-2 p-0"
              onClick={() => handleTooltipCopy(`https://${domain.name}`, index)}
            >
              <Icons.Copy className="stroke-primary-800" />
            </Button>
          </Tooltip>
          <a
            className="text-primary-800 text-left max-w-[424px] truncate"
            href={`https://${domain.name}`}
            target="_blank"
            rel="noreferrer"
          >
            {domain.name}
          </a>
        </div>
      ),
    },
    {
      item: (() => {
        switch (domain.status) {
          case 'connected':
            return <Badge colorScheme="green">{t('connected')}</Badge>
          case 'connecting':
            return <Badge colorScheme="blue">{t('connecting')}</Badge>
          case 'detached':
            return <Badge colorScheme="red">{t('notFount')}</Badge>
          default:
            return <Badge colorScheme="gray">{t('disconnected')}</Badge>
        }
      })(),
    },
    {
      item: <p className="capitalize">{domain.origin}</p>,
    },
    {
      item: <div className="max-w-[200px] truncate">{domain.projectName}</div>,
    },
    {
      item: formatter.dateTime(new Date(domain.createdAt), {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      }),
    },
  ])

  const options = listAll?.data?.map((domain) => {
    const settingsOption = {
      icon: (
        <TooltipIcon title={t('config')}>
          <Icons.Settings
            height={20}
            width={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`domain-edit-${domain.path}`}
          />
        </TooltipIcon>
      ),
      name: t('config'),
      link: `/domains/${domain.id}`,
      event_label: 'CTA configurações domínio',
    }

    return [settingsOption]
  })

  return (
    <>
      {listAll.firstLoading && (
        <>
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
        </>
      )}

      {!listAll.firstLoading &&
        (rows?.length > 0
          ? (
          <Table rows={rows} options={options} />
            )
          : (
          <Domains.NotFound />
            ))}

      {listAll.data?.length > 0 && (
        <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN} />
      )}
    </>
  )
}
