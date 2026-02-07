import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { useMobileRows } from '@/components/atoms/mobile-rows'
import ElevioModal from '@/components/molecules/elevio-modal'
import PaginationStates from '@/components/molecules/pagination-states'
import { temisRepository } from '@/repository/temis-repository'
import { automationFiltersActions, automationFiltersStore } from '@/store/ducks/automation-filters'
import NotFound from '../not-found'
import Table from '../table'
import { Loading } from './loading'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp', {
    returnObjects: true,
  })
  const { filters: automationFilters } = useSnapshot(automationFiltersStore)
  const { useListMobileSessions } = temisRepository
  const { data, isLoading } = useListMobileSessions()
  const rows = useMobileRows(data || [])

  if (isLoading) {
    return <Loading />
  }

  if (!data?.length) {
    return (
      <div className="w-full rounded-2xl sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <NotFound />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-col gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        {Boolean(rows?.length) && (
          <Fragment>
            <Table rows={rows} />

            <div className="flex w-full">
              <PaginationStates
                page={automationFilters.page || 1}
                perPage={automationFilters.perPage || 10}
                onChangePage={(pages) => automationFiltersActions.setPagination(pages)}
                onChangePerPage={(perPages) => automationFiltersActions.setPerPage(perPages)}
                limitPages={0}
              />
            </div>
          </Fragment>
        )}
      </div>

      <ElevioModal category={t.title} />
    </div>
  )
}
