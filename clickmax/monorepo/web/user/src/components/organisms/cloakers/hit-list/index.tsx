import { Badge, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { format, formatDistanceToNow } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Typography from '@/components/atoms/typography'
import PaginationStates from '@/components/molecules/pagination-states'
import { useSheet } from '@/hook/use-sheet'
import type { Cloaker } from '@/services/cloakers/cloakers-contracts'
import { useTrafficsCloakerQuery } from '@/services/cloakers/use-cloaker-query'
import { cloakerFiltersStore } from '@/store/ducks/cloaker-filters'
import { customSort } from '@/utils/custom-sort'
import NotFound from './not-found'
import Table from './table'
export const HitListCloakerModal = NiceModal.create(({ cloaker }: { cloaker: Cloaker }) => {
  {
    const { t: translations } = useTranslation()
    const t = translations('Cloakers.List', { returnObjects: true })

    const [page, setPage] = useState(1)
    const [perPage, setPerPage] = useState(10)

    const { visible, close } = useSheet()

    const { data: traffics } = useTrafficsCloakerQuery({
      projectSlug: cloaker?.projectSlug,
      cloakerRoute: cloaker?.route,
      page,
      perPage,
    })

    const {
      cloakerTraffics: { ordersTraffics },
    } = useSnapshot(cloakerFiltersStore)

    const handleClose = () => close()

    interface CloakerTraffic {
      createdAt: Date
      status: 'allowed' | 'blocked'
      reason: string
      country: string
      userAgent: string
    }

    interface RowItem {
      item: JSX.Element
    }

    const rows: RowItem[][] = traffics?.data
      ?.sort((a: CloakerTraffic, b: CloakerTraffic) =>
        customSort(a as unknown as Record<string, string>, b as unknown as Record<string, string>, {
          ...ordersTraffics,
          order: ordersTraffics.order as 'asc' | 'desc',
        }),
      )
      .map((cloakerTraffics: CloakerTraffic) => [
        {
          item: (
            <div className="w-full whitespace-normal break-words">
              <p className="font-medium text-sm text-text-darker">
                {format(cloakerTraffics.createdAt, 'dd/MM/yyyy HH:mm:ss')}
              </p>
              <p className="font-medium text-sm text-text-lighter">
                {formatDistanceToNow(cloakerTraffics.createdAt)}
              </p>
            </div>
          ),
        },
        {
          item:
            cloakerTraffics.status === 'allowed' ? (
              <Badge colorScheme="green">{t.unlocked}</Badge>
            ) : (
              <Badge colorScheme="red">{t.locked}</Badge>
            ),
        },
        {
          item: (
            <div className="w-[200px] whitespace-normal break-words">
              <p className="font-medium text-sm text-text-lighter">{cloakerTraffics.reason}</p>
            </div>
          ),
        },
        {
          item: <span>{cloakerTraffics.country}</span>,
        },
        {
          item: (
            <div className="w-[230px] whitespace-normal break-words">
              <p className="font-medium text-text-lighter text-xs">{cloakerTraffics.userAgent}</p>
            </div>
          ),
        },
      ])

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="sm:max-w-[1300px]">
            <Modal.Title>{t.title}</Modal.Title>
            {rows && rows.length > 0 ? (
              <>
                <div className="py-6">
                  <Table rows={rows} />
                </div>
                <Typography.Body size="sm" className="font-bold text-text-lighter">
                  Total de acessos: {traffics?.data?.meta?.itens}
                </Typography.Body>
                <PaginationStates
                  page={page}
                  perPage={perPage}
                  onChangePage={(pages) => setPage(pages)}
                  onChangePerPage={(perPages) => setPerPage(perPages)}
                  limitPages={traffics?.data?.meta?.pages}
                />
              </>
            ) : (
              <NotFound />
            )}
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  }
})
