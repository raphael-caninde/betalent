import { getRouteApi } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal'
import PaginationStates from '@/components/molecules/pagination-states'
import RadioGroup from '@/components/molecules/radio-group'
import type { RowItem } from '@/components/molecules/table'
import TablePrimitive from '@/components/molecules/table'
import type { IntegrationsShowRequest } from '@/services/integrations/integrations-contract'
import {
  useIntegrationsShowQuery,
  useIntegrationsWebhooksFilters,
} from '@/services/integrations/use-integrations-query'
import { webhookFiltersActions, webhookFiltersStore } from '@/store/ducks/webhook-filters'
import buildPayload from '@/utils/buildPayload'

export default function Table({
  rows,
}: {
  rows:
    | {
        item: JSX.Element
      }[][]
    | undefined
}) {
  const { t: translations } = useTranslation()
  const t = translations('ViewsWebhook.Table', { returnObjects: true })

  const routeApi = getRouteApi('/_auth/$org/integrations/$integrationId')
  const params = routeApi.useSearch()
  const { integrationId } = routeApi.useParams()
  const type = params?.type || ''

  const { filters: webhookFilters } = useSnapshot(webhookFiltersStore)

  const keys = ['column', 'order', 'status']

  const { data: dataShow } = useIntegrationsShowQuery({
    ...buildPayload(keys, webhookFilters, {
      page: webhookFilters.page,
      perPage: webhookFilters.perPage,
    }),
    integrationId: integrationId || '',
    type: type || '',
  } as IntegrationsShowRequest)

  const { data: viewWebhooksFilters } = useIntegrationsWebhooksFilters({
    integrationId: integrationId || '',
    type: type || '',
  })

  useEffect(() => {
    webhookFiltersActions.reset()
    webhookFiltersActions.setPagination(1)
  }, [])

  const createAtOrderList = [
    {
      id: 'DESC',
      title: t.descDate,
    },
    {
      id: 'ASC',
      title: t.ascDate,
    },
  ]

  const filterByStatusOptions = [
    {
      component: viewWebhooksFilters?.status.map((item, index) => {
        const statusList = {
          COMPLETED: t.completed,
          DELAYED: t.connecting,
          PROCESSING: t.connecting,
          FAILED: t.failed,
        }

        if (item.count > 0) {
          return (
            <div className="flex items-center justify-between" key={item.key}>
              <Checkbox
                id={`${index}-status`}
                checked={webhookFilters.status.includes(item.key)}
                containerClass="mb-2"
                label={
                  <div className="flex w-full max-w-[132px] truncate">{statusList[item.key]}</div>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    webhookFiltersActions.set('status', item.key)

                    return
                  }
                  webhookFiltersActions.remove('status', item.key)
                }}
              />
              <p className="rounded bg-details-focus p-1 font-bold text-heading text-xs">
                {item.count}+
              </p>
            </div>
          )
        }
        return null
      }),
    },
  ]

  const filterByCreatedAtOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer pb-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={createAtOrderList}
            value={webhookFilters.selectedOrder.created_at}
            onChange={(order) => {
              webhookFiltersActions.setOrder('created_at', order as string)
            }}
            className="w-full"
          />
        </>
      ),
    },
  ]

  const columns = [
    {
      column: t.transaction,
    },
    {
      column: (
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={webhookFilters.selectedFilters.includes('created_at')}
          closeFunction={() => webhookFiltersActions.removeOrder('created_at')}
          clearButtonFunction={() =>
            webhookFiltersActions.remove('selectedFilters', 'created_at', true)
          }
          confirmButtonFunction={() => {
            webhookFiltersActions.setSelected('selectedFilters', 'created_at')
          }}
        >
          <div className="flex max-w-max cursor-pointer gap-2">{t.date}</div>
        </DropdownPortal>
      ),
    },
    {
      column: (
        <DropdownPortal
          options={filterByStatusOptions}
          controller={webhookFilters.selectedFilters.includes('status')}
          closeFunction={() => webhookFiltersActions.resetSingleFilter('status')}
          clearButtonFunction={() =>
            webhookFiltersActions.remove('selectedFilters', 'status', true)
          }
          confirmButtonFunction={() => {
            if (webhookFilters.status.length > 0) {
              webhookFiltersActions.setSelected('selectedFilters', 'status')
            } else {
              webhookFiltersActions.remove('selectedFilters', 'status')
            }
          }}
        >
          <div className="flex max-w-max cursor-pointer gap-2">{t.status}</div>
        </DropdownPortal>
      ),
    },
  ]

  return (
    <div className="mt-8">
      <TablePrimitive columns={columns} rows={rows as RowItem[][]} />

      {dataShow && dataShow?.data?.records?.length > 0 && (
        <PaginationStates
          page={webhookFilters.page}
          perPage={webhookFilters.perPage}
          onChangePage={(page) => webhookFiltersActions.setPagination(page)}
          onChangePerPage={(perPage) => webhookFiltersActions.setPerPage(perPage)}
          limitPages={dataShow?.meta?.countPages}
          /*   limitItems={show.meta?.itens} */
        />
      )}
    </div>
  )
}
