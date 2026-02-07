import { Badge } from '@clickmax/ui'
import { getRouteApi } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import Card from '@/components/molecules/card'
import type { IntegrationsShowRequest } from '@/services/integrations/integrations-contract'
import { useIntegrationsShowQuery } from '@/services/integrations/use-integrations-query'
import { webhookFiltersStore } from '@/store/ducks/webhook-filters'
import { openIntegrationDetailsModal } from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'
import NotFound from '../not-found'
import Table from '../table'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('ViewsWebhook.Table', { returnObjects: true })

  const routeApi = getRouteApi('/_auth/$org/integrations/$integrationId')
  const params = routeApi.useSearch()
  const { integrationId } = routeApi.useParams()
  const type = params?.type || ''

  const { filters: webhookFilters } = useSnapshot(webhookFiltersStore)

  const keys = ['column', 'order', 'status']
  const { data: dataShow, isLoading } = useIntegrationsShowQuery({
    ...buildPayload(keys, webhookFilters, {
      page: webhookFilters.page,
      perPage: webhookFilters.perPage,
    }),
    integrationId: integrationId || '',
    type: type || '',
  } as IntegrationsShowRequest)

  const rows = dataShow?.data?.records.map((integration) => {
    return [
      {
        item: (
          <div className="flex items-end gap-3">
            <div className="flex w-full max-w-[268px] truncate">
              <p className="max-w-[200px] truncate text-left text-[#03A0F0]">{integration.id}</p>
            </div>
            <Icons.LoupeBox
              onClick={() => {
                void openIntegrationDetailsModal({
                  info: {
                    id: integration.id,
                    headers: integration.headers as { [key: string]: string },
                    body: integration?.body,
                    date: integration.date,
                    type: type || '',
                  },
                })
              }}
              className="cursor-pointer stroke-[#03A0F0]"
              width={24}
              height={24}
            />
          </div>
        ),
      },
      {
        item: (
          <div className="flex items-end gap-3">
            <div className="w-full max-w-[268px] truncate">
              <p className="max-w-[200px] truncate font-medium text-sm text-text-darker">
                {new Date(integration.date).toLocaleDateString()}
              </p>
              <p className="max-w-[200px] text-left text-text-darker">
                {new Date(integration.date).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ),
      },
      {
        item: (() => {
          switch (integration.status) {
            case 'COMPLETED':
              return <Badge colorScheme="green">{t.connected}</Badge>
            case 'PROCESSING':
              return <Badge colorScheme="blue">{t.connecting}</Badge>
            case 'DELAYED':
              return <Badge colorScheme="gray">{t.notFount}</Badge>
            default:
              return <Badge colorScheme="red">{t.failed}</Badge>
          }
        })(),
      },
    ]
  })

  /*   useEffect(() => {
    if (rows?.length === 0) {
      integrationActions.setCurrent('All')
    }
  }, [rows]) */

  return (
    <>
      {isLoading ? (
        <Skeleton.WebhooksCards
          repeat={5}
          className="h-[114px] w-full max-w-[268px] rounded-[4px]"
        />
      ) : (
        <div className="cards-container-cols-5">
          <Card title={t.all} value={dataShow?.data?.all || 0} />
          <Card title={t.completed} value={dataShow?.data?.completed || 0} />
          <Card title={t.connecting} value={dataShow?.data?.processing || 0} />
          <Card title={t.disconnected} value={dataShow?.data?.failed || 0} />
          <Card title={t.notFount} value={dataShow?.data?.delayed || 0} />
        </div>
      )}
      {isLoading ? (
        <Skeleton.Table className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
      ) : dataShow?.data && dataShow.data.records.length > 0 ? (
        <Table rows={rows} />
      ) : (
        <NotFound />
      )}
    </>
  )
}
