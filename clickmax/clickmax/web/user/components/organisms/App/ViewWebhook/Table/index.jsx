'use client'

import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Checkbox, DropdownPortal } from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import DetailsModal from '../DetailsModal'
import { useParams } from 'next/navigation'
import { useRouter } from '@/hooks'
import { globalStore } from '@/store'
import { webhookFiltersActions, webhookFiltersStore } from '@/store/ducks/webhookFilters'
import buildPayload from '@/utils/buildPayload'
import { integrationActions } from '@/store/ducks/integration'

export default function Table ({ rows, options }) {
  const t = useTranslations('ViewsWebhook.Table')

  const { integrationId } = useParams()
  const { searchParams } = useRouter()
  const type = searchParams.get('type')

  const { webhookFilters, integration: { show, viewWebhooksFilters } } = useSnapshot(globalStore)

  const getWebhookList = () => {
    const keys = ['column', 'order', 'status']
    webhookFiltersActions.setPagination('page', 1)

    integrationActions.show(buildPayload(keys, webhookFilters.filters, { integrationId, type, page: 1, perPage: webhookFilters.filters.perPage }))
  }

  useEffect(() => {
    webhookFiltersActions.reset()
    integrationActions.getViewWebhooksFilters({ integrationId, type })
  }, [])

  useEffect(() => {
    if (webhookFilters.filters.refetch) {
      getWebhookList()
      webhookFiltersActions.set('refetch', false)
    }
  }, [webhookFilters.filters.refetch])

  const createAtOrderList = [
    {
      id: 'DESC',
      title: t('descDate'),
    },
    {
      id: 'ASC',
      title: t('ascDate'),
    },
  ]

  const filterByStatusOptions = [{
    component: viewWebhooksFilters.data?.status.map((item, index) => {
      const statusList = {
        COMPLETED: t('completed'),
        DELAYED: t('connecting'),
        PROCESSING: t('connecting'),
        FAILED: t('failed')
      }

      if (item.count > 0) {
        return (
          <div className='flex justify-between items-center' key={index}>
            <Checkbox
              id={`${index}-status`}
              checked={webhookFilters.filters.status.includes(item.key)}
              containerClass="mb-2"
              label={<div className="flex w-full max-w-[132px] truncate">{statusList[item.key]}</div>}
              onCheckedChange={(checked) => {
                if (checked) {
                  webhookFiltersActions.set('status', item.key)

                  return
                }
                webhookFiltersActions.remove('status', item.key)
              }}
            />
            <p className='text-xs font-bold text-heading bg-details-focus rounded p-1'>{item.count}+</p>
          </div>
        )
      }
      return null
    })
  }]

  const filterByCreatedAtOptions = [{
    component: <>
      <RadioGroup
        optionClass='mb-0 gap-2 cursor-pointer pb-2'
        itemsClass='items-center justify-center'
        textClass='!text-sm !text-subtitle'
        itens={createAtOrderList}
        value={webhookFilters.filters.selectedOrder.created_at}
        onChange={(order) => {
          webhookFiltersActions.setOrder('created_at', order)
        }}
        className="w-full"
      ></RadioGroup>
    </>
  }]

  const columns = [
    {
      column: t('transaction'),
    },
    {
      column:
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={webhookFilters.filters.selectedFilters.includes('created_at')}
          closeFunction={() => webhookFiltersActions.removeOrder('created_at')}
          clearButtonFunction={() => webhookFiltersActions.remove('selectedFilters', 'created_at', true)}
          confirmButtonFunction={() => {
            webhookFiltersActions.setSelected('selectedFilters', 'created_at')
            getWebhookList()
          }}
        >
          <div className='flex cursor-pointer gap-2 max-w-max'>
            {t('date')}
          </div>
        </DropdownPortal>
    },
    {
      column:
        <DropdownPortal
          options={filterByStatusOptions}
          controller={webhookFilters.filters.selectedFilters.includes('status')}
          closeFunction={() => webhookFiltersActions.resetSingleFilter('status')}
          clearButtonFunction={() => webhookFiltersActions.remove('selectedFilters', 'status', true)}
          confirmButtonFunction={() => {
            if (webhookFilters.filters.status.length > 0) {
              webhookFiltersActions.setSelected('selectedFilters', 'status')
            } else {
              webhookFiltersActions.remove('selectedFilters', 'status')
            }
            getWebhookList()
          }}
        >
          <div className='flex cursor-pointer gap-2 max-w-max'>
            {t('status')}
          </div>
        </DropdownPortal>
    },
  ]

  return (
    <div className='mt-8'>
      <TablePrimitive columns={columns} rows={rows} options={options} />

      {show && show.data?.length > 0 && (
        <PaginationStates
          page={webhookFiltersStore.filters.page}
          perPage={webhookFiltersStore.filters.perPage}
          onChangePage={page =>
            webhookFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            webhookFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={show.meta?.pages}
          limitItems={show.meta?.itens}
        />
      )}

      <DetailsModal />
    </div>
  )
}
