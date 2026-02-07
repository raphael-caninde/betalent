import { ListFlowsModesItem, type ListFlowsParams } from '@clickmax/flows-sdk'
import { Button } from '@clickmax/ui'
import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { useAutomationRows } from '@/components/atoms/automation-rows'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import Switch from '@/components/atoms/switch'
import ElevioModal from '@/components/molecules/elevio-modal'
import PaginationStates from '@/components/molecules/pagination-states'
import useRouterHook from '@/hook/use-router'
import { useListFlowQuery } from '@/services/automations/use-automation-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { automationFiltersActions, automationFiltersStore } from '@/store/ducks/automation-filters'
import FilterNotFound from '../filter-not-found'
import NotFound from '../not-found'
import Table from '../table'
import { Loading } from './loading'

export default function Body() {
  const { projectId } = useRouterHook()
  const { t: translations } = useTranslation()
  const tFilters = translations('Automations.Filters', { returnObjects: true })

  const { data: userData } = useUserQuery()
  const { t: tCategories } = useTranslation(undefined, {
    keyPrefix: 'Automations.Body.Status',
  })

  const { filters: automationFilters } = useSnapshot(automationFiltersStore)
  const { data: listAll, isLoading } = useListFlowQuery({
    ...(automationFilters as ListFlowsParams),
    projectId,
  })

  const rows = useAutomationRows(listAll?.data)

  const [filterCategories, setFilterCategories] = useState<string[]>([])
  const [showArchived, setShowArchived] = useState(false)

  const applyModeFilters = (selectedModes: string[]) => {
    automationFiltersStore.filters.modes = selectedModes as (keyof typeof ListFlowsModesItem)[]
    automationFiltersStore.filters.page = 1
  }

  const filterByCategoryOptions = [
    {
      component: Object.keys(ListFlowsModesItem)
        .filter(
          (item) => userData?.profile.template || (item !== 'template' && item !== 'archived'),
        )
        ?.map((item) => (
          <div className="flex items-center justify-between p-3 pl-4" key={item}>
            <Checkbox
              id={`${item}-category`}
              checked={filterCategories.includes(item)}
              containerClass="gap-3"
              labelClass="font-inter font-normal text-[#484D4B] text-sm"
              label={tCategories(item as 'draft')}
              onCheckedChange={(checked) => {
                let newCategories = []

                if (checked) {
                  newCategories = [...filterCategories, item]
                } else {
                  newCategories = filterCategories.filter((item2) => item2 !== item)
                }

                setFilterCategories(newCategories)
                applyModeFilters(newCategories)
              }}
            />
          </div>
        )),
    },
  ]

  if (isLoading) {
    return <Loading />
  }

  if (!listAll?.data.length && !filterCategories.length) {
    return <NotFound />
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-col gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        {(listAll?.data.length || filterCategories.length) && (
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex w-full items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <DropdownPortal
                  options={filterByCategoryOptions}
                  clearButtonFunction={() => {
                    setFilterCategories([])
                    applyModeFilters([])
                  }}
                  selectAllButtonFunction={() => {
                    const allItems = Object.keys(ListFlowsModesItem)
                    setFilterCategories(allItems)
                    applyModeFilters(allItems)
                  }}
                  disabledSelectAllButton={
                    filterCategories?.length === Object.keys(ListFlowsModesItem)?.length
                  }
                  disabledClearButton={filterCategories?.length === 0}
                >
                  Status
                </DropdownPortal>

                <Button variant="ghost" className="border-2 bg-transparent py-2">
                  <div className="flex flex-row gap-3">
                    <p>{tFilters.showArchived}</p>
                    <Switch
                      enabled={showArchived}
                      onChange={(checked) => {
                        const filters = automationFiltersStore.filters
                          .modes as (keyof typeof ListFlowsModesItem)[]
                        setShowArchived(checked)
                        if (checked) {
                          applyModeFilters([...filters, 'archived'])
                          setFilterCategories([...filterCategories, 'archived'])
                        } else {
                          applyModeFilters(filters.filter((item) => item !== 'archived'))
                          setFilterCategories(
                            filterCategories.filter((item) => item !== 'archived'),
                          )
                        }
                      }}
                      hasIcon
                    />
                  </div>
                </Button>
              </div>
            </div>
          </div>
        )}

        {!listAll?.data.length && Boolean(filterCategories.length) && <FilterNotFound />}

        {Boolean(listAll?.data.length) && (
          <Fragment>
            <Table rows={rows} />

            <div className="flex w-full">
              <PaginationStates
                page={automationFilters.page || 1}
                perPage={automationFilters.perPage || 10}
                onChangePage={(pages) => automationFiltersActions.setPagination(pages)}
                onChangePerPage={(perPages) => automationFiltersActions.setPerPage(perPages)}
                limitPages={listAll?.meta.countPages || 0}
              />
            </div>
          </Fragment>
        )}
      </div>

      <ElevioModal category="Automações" />
    </div>
  )
}
