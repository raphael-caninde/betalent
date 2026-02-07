'use client'

import { Table as TablePrimitive } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { useParams } from 'next/navigation'
import { Badge, Icons, TooltipIcon } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function Table () {
  const t = useTranslations('ProjectSetting.Dashboard')

  const { projectSlug } = useParams()
  const { project, domain } = useSnapshot(globalStore)
  useEffect(() => {
    globalActions.filter.getDomainsUnused()
    globalActions.project.domains({ projectSlug })
    globalActions.domain.setRefetch()
  }, [projectSlug, domain.refetch])

  const rows = project.domains.data?.map(domain => [
    {
      item: (<div>{domain.name}</div>),
    },
    {
      item: (<div>{domain.origin === 'clickmax' ? 'Interna' : 'Externa'}</div>),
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
  ])

  const columns = [
    {
      column: 'URL'
    },
    {
      column: 'Origem'
    },
    {
      column: 'Status'
    },
  ]

  const options = project.domains.data?.map((domain) => {
    const settingsOption = {
      icon: (
        <TooltipIcon title={t('setting')}>
          <Icons.Settings
            height={20}
            width={20}
            className="stroke-primary-800 pointer-events-none"
            data-cy={`domain-edit-${domain.path}`}
          />
        </TooltipIcon>
      ),
      name: t('setting'),
      link: `/domains/${domain.id}`,
      event_label: 'CTA configurações domínio',
    }

    const options = [settingsOption]

    const Unlink = (domain.origin !== 'clickmax') && {
      icon: (
        <TooltipIcon title={t('unlink')}>
          <Icons.Unlink
            height={20}
            width={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: t('unlink'),
      onClick: () =>
        globalActions.domain.edit({
          domainId: domain.id,
          projectId: null,
          pageId: domain.pageId,
        })

    }

    if (Unlink) {
      options.push(Unlink)
    }

    return options
  })

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} />
    </div>
  )
}
