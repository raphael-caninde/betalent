'use client'

import {
  PaginationStates,
  RadioGroup,
  Table as TablePrimitive,
} from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Pages } from '../..'
import { Checkbox, DropdownPortal } from '@/components/atoms'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { DeleteModal, DuplicateModal } from '..'
import { globalStore } from '@/store'
import buildPayload from '@/utils/buildPayload'
import {
  pageFiltersActions,
  pageFiltersStore,
} from '@/store/ducks/pageFilters'
import { pageActions } from '@/store/ducks/page'
import { analyticsActions } from '@/store/ducks/analytics'
import { useParams } from 'next/navigation'

export default function Table ({ rows, options }) {
  const t = useTranslations('Pages')
  const t2 = useTranslations('PageTypes')

  const { pageFilters, page } = useSnapshot(globalStore)
  const { projectSlug } = useParams()

  const getPageList = () => {
    const keys = ['column', 'order', 'funnelId', 'type']
    pageFiltersActions.setPagination('page', 1)

    pageActions.listAll(
      buildPayload(keys, pageFilters.filters, {
        projectSlug,
        page: 1,
        perPage: pageFilters.filters.perPage,
      })
    )
  }

  useEffect(() => {
    pageFiltersActions.reset()
    pageActions.getPagesFilters({ projectSlug })

    analyticsActions.resetList({ pages: 'pages' })
    analyticsActions.show({ pages: 'pages', projectSlug })
  }, [])

  useEffect(() => {
    if (pageFilters.filters.refetch) {
      getPageList()
      pageFiltersActions.set('refetch', false)
    }
  }, [pageFilters.filters.refetch])

  const nameOrderList = [
    {
      id: 'ASC',
      title: t('Table.asc'),
    },
    {
      id: 'DESC',
      title: t('Table.desc'),
    },
  ]

  const filterByNameOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={nameOrderList}
            value={pageFilters.filters.selectedOrder.name}
            onChange={(order) => {
              pageFiltersActions.setOrder('name', order)
            }}
            className="w-full"
          ></RadioGroup>
        </>
      ),
    },
  ]

  const filterByTypeOptions = [
    {
      component: page.pageFilters.data?.type.map((item, index) => {
        if (item.count > 0 && item.key) {
          return (
            <div className="flex justify-between items-center " key={index}>
              <Checkbox
                id={`${index}-project`}
                checked={pageFilters.filters.type.includes(item.key)}
                containerClass="mb-2"
                label={
                  <span className="flex w-full max-w-[132px] truncate">
                    {t2(item.key)}
                  </span>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    pageFiltersActions.set('type', item.key)

                    return
                  }
                  pageFiltersActions.remove('type', item.key)
                }}
              />
              <p className="text-xs font-bold text-heading bg-details-focus rounded p-1">
                {item.count}+
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const filterByFunnelOptions = [
    {
      component: page.pageFilters.data?.funnel.map((item, index) => {
        if (item.count > 0 && item.key) {
          return (
            <div className="flex justify-between items-center " key={index}>
              <Checkbox
                id={`${index}-project`}
                checked={pageFilters.filters.funnelId.includes(item.key)}
                containerClass="mb-2"
                label={
                  <span className="flex w-full max-w-[132px] truncate">
                    {item.name}
                  </span>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    pageFiltersActions.set('funnelId', item.key)

                    return
                  }
                  pageFiltersActions.remove('funnelId', item.key)
                }}
              />
              <p className="text-xs font-bold text-heading bg-details-focus rounded p-1">
                {item.count}+
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const columns = [
    {
      column: '',
    },
    {
      column: (
        <DropdownPortal
          options={filterByNameOptions}
          controller={pageFilters.filters.selectedFilters.includes('name')}
          closeFunction={() => pageFiltersActions.removeOrder('name')}
          clearButtonFunction={() =>
            pageFiltersActions.remove('selectedFilters', 'name', true)
          }
          confirmButtonFunction={() => {
            pageFiltersActions.setSelected('selectedFilters', 'name')
            getPageList()
          }}
          buttonClass='flex max-w-max gap-2 '
        >
          <div className="flex cursor-pointer">{t('Table.pages')}</div>
        </DropdownPortal>
      ),
    },
    {
      column: <p>Link</p>,
    },
    {
      column: (
        <DropdownPortal
          options={filterByTypeOptions}
          controller={pageFilters.filters.selectedFilters.includes('type')}
          closeFunction={() => pageFiltersActions.resetSingleFilter('type')}
          clearButtonFunction={() =>
            pageFiltersActions.remove('selectedFilters', 'type', true)
          }
          confirmButtonFunction={() => {
            if (pageFilters.filters.type.length > 0) {
              pageFiltersActions.setSelected('selectedFilters', 'type')
            } else {
              pageFiltersActions.remove('selectedFilters', 'type')
            }
            getPageList()
          }}
          buttonClass='flex max-w-max gap-2 '

        >
          <div className="flex cursor-pointer text-start">{t('Table.type')}</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <DropdownPortal
          options={filterByFunnelOptions}
          controller={pageFilters.filters.selectedFilters.includes('funnelId')}
          closeFunction={() => pageFiltersActions.resetSingleFilter('funnelId')}
          clearButtonFunction={() =>
            pageFiltersActions.remove('selectedFilters', 'funnelId', true)
          }
          confirmButtonFunction={() => {
            if (pageFilters.filters.funnelId.length > 0) {
              pageFiltersActions.setSelected('selectedFilters', 'funnelId')
            } else {
              pageFiltersActions.remove('selectedFilters', 'funnelId')
            }
            getPageList()
          }}
          buttonClass='flex max-w-max gap-2 '
        >
          <div className="flex cursor-pointer">{t('Table.funnel')}</div>
        </DropdownPortal>
      ),
    },
    {
      column: <p className='max-w-[80px]'>{t('Table.uniqueViews')}</p>,
    },
    {
      column: t('Table.description'),
    },
  ]

  return (
    <>
      <div className="mt-8">
        <TablePrimitive columns={columns} rows={rows} options={options} isImage/>

        {page.listAll && page.listAll.data?.length > 0 && (
          <PaginationStates
            page={pageFiltersStore.filters.page}
            perPage={pageFiltersStore.filters.perPage}
            onChangePage={page =>
              pageFiltersActions.setPagination('page', page)
            }
            onChangePerPage={perPage =>
              pageFiltersActions.setPagination('perPage', perPage)
            }
            limitPages={page.listAll.meta.pages}
            limitItems={page.listAll.meta.itens}
          />
        )}
      </div>

      <DuplicateModal />
      <DeleteModal />
      <Pages.RecreateModal />
    </>
  )
}
