'use client'

import { Button, Skeleton, Tooltip, TooltipIcon } from '@/components/atoms'
import Table from '../Table'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { Card, ElevioModal } from '@/components/molecules'
import { ElevioCategories, Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import Image from 'next/image'
import { globalStore } from '@/store'
import { pageActions } from '@/store/ducks/page'
import buildPayload from '@/utils/buildPayload'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import ExceededModal from '../../ExceededModal'
import { NotFound } from '..'
import { Icons } from '@clickmax/ui'
import { useCopyToClipboard } from '@/hooks'
import Preview from '../Preview'

export default function Body () {
  const t = useTranslations('Pages.Body')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('Pages')

  const { projectSlug } = useParams()

  const {
    analytics,
    page: { listAll, refetch },
    pageFilters,
  } = useSnapshot(globalStore)

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    pageActions.listAll(
      buildPayload(keys, pageFilters?.filters, {
        projectSlug,
        page: pageFilters.filters.page,
        perPage: pageFilters.filters.perPage,
      })
    )
  }, [refetch, pageFilters.filters.page, pageFilters.filters.perPage])

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const rows = listAll.data?.map((page, index) => {
    return [
      {
        item: (
          <Image
            src={page.imageUrl || '/images/default-thumbnail.png'}
            width={80}
            height={48}
            className="rounded w-[80px] h-[48px] object-cover object-top max-w-[80px] max-h-[48px] border border-gray-100"
          />
        ),
      },
      {
        item: (
          <div className="w-full min-w-[200px] truncate">
            <p
              className="text-text-darker text-sm font-medium max-w-[200px] truncate"
              data-cy={`page-name-${page.slug}`}
            >
              {page.name}
            </p>
          </div>
        ),
      },
      {
        item: (
          <div className="flex items-center gap-2 max-w-[200px]">
            <Tooltip
              message={t('link')}
              side="bottom"
              open={openTooltip[index] || false}
            >
              <Button
                className="btn btn-outlined-primary !border-0 flex gap-2 p-0"
                onClick={() => handleTooltipCopy(`https://${page.url}`, index)}
              >
                <Icons.Copy className="stroke-primary-800" />
              </Button>
            </Tooltip>
            <button
              onClick={() => modalActions.open({ id: Modals.PAGE_PREVIEW, info: { page: page.url } })}
              className="text-primary-800 text-left block max-w-[200px] truncate"
            >
              {page.url}
            </button>
          </div>
        ),
      },
      {
        item: (
          <div className="!max-w-[130px] truncate">
            {page.type ? t2(page.type) : t('notFound')}
          </div>
        ),
      },
      {
        item: (
          <div className="!max-w-[150px] truncate">
            {page.funnelName ? page.funnelName : '-'}
          </div>
        ),
      },
      {
        item: <p className="text-end">{page.uniqueViews || 0}</p>,
      },
      {
        item: (
          <p className="max-w-[200px] truncate">
            {page.description || t('notFound')}
          </p>
        ),
      },
    ]
  })

  const options = listAll?.data?.map((page) => {
    const isBroken = page.editorVersion === 'broken'

    const viewOption = {
      icon: (
        <TooltipIcon title={t('viewNewPage')}>
          <Icons.EyeVisible
            className="stroke-primary-800 min-w-[16px] pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('viewNewPage'),
      external: page.url,
    }

    const duplicateOption = {
      icon: (
        <TooltipIcon title={t('duplicate')}>
          <Icons.Duplicate
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`page-duplicate-${page.slug}`}
          />
        </TooltipIcon>
      ),
      name: t('duplicate'),
      payload: {
        id: Modals.DUPLICATE_PAGES,
        info: {
          name: page.name,
          projectSlug: page.projectSlug,
          pageSlug: page.slug,
        },
      },
    }

    const editOption = {
      icon: (
        <TooltipIcon title={isBroken ? t('recreate') : t('edit')}>
          <Icons.Edit
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: isBroken ? t('recreate') : t('edit'),
      blank: true,
      link: `/projects/${page.projectSlug}/pages/${page.slug}/editor`,
      onClick: isBroken
        ? () =>
            modalActions.open({
              id: Modals.RECREATE_PAGE,
              info: { pageSlug: page.slug },
            })
        : undefined,
    }

    const settingsOption = {
      icon: (
        <TooltipIcon title={t('setting')}>
          <Icons.Settings
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`page-edit-properties-${page.slug}`}
          />
        </TooltipIcon>
      ),
      name: t('setting'),
      link: `/projects/${page.projectSlug}/pages/${page.slug}`,
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
            data-cy={`page-delete-${page.slug}`}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_PAGE,
        info: {
          projectSlug: page.projectSlug,
          pageSlug: page.slug,
          name: page.name,
        },
      },
      divide: true,
    }

    return [
      viewOption,
      duplicateOption,
      editOption,
      settingsOption,
      deleteOption,
    ]
  })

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
              title={t3('Table.totalPages')}
              value={
                analytics.pages.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.pages?.data?.pages
                    )
              }
            />
            <Card
              title={t3('Table.uniqueViews')}
              value={
                analytics.pages.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.pages?.data?.uniqueViews
                    )
              }
            />
            <Card
              title={t3('Table.uniqueViewsLastMonth')}
              value={
                analytics.pages.firstLoading
                  ? (
                  <Skeleton.Button className="h-[32px] w-[90px] rounded-lg" />
                    )
                  : (
                      analytics.pages?.data?.uniqueViewsLastMonth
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
        <ElevioModal category="Páginas" categoryId={ElevioCategories.PAGE} />
      )}
      <ExceededModal />
      <Preview />
    </>
  )
}
