import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import RadioGroup from '@/components/molecules/radio-group'
import { useDomainFiltersQuery } from '@/services/domains/use-domain-querys'
import { domainFiltersActions, domainFiltersStore } from '@/store/ducks/domain-filters'

export default function useDomainColumns() {
  const { t: translations } = useTranslation()
  const td = translations('Domains', { returnObjects: true })
  const { data: domainFilters } = useDomainFiltersQuery()

  const { filters } = useSnapshot(domainFiltersStore)
  const nameOrderList = [
    {
      id: 'ASC',
      title: td.asc,
    },
    {
      id: 'DESC',
      title: td.desc,
    },
  ]

  const createAtOrderList = [
    {
      id: 'DESC',
      title: td.descDate,
    },
    {
      id: 'ASC',
      title: td.ascDate,
    },
  ]

  const filterByStatusOptions = [
    {
      component: domainFilters?.data.status.map((item, index) => {
        const statusList = {
          connected: td.Body.connected,
          connecting: td.Body.connecting,
          detached: td.Body.notFount,
          disconnected: td.Body.disconnected,
        }

        if (item.count > 0) {
          return (
            <div className="flex items-start justify-between" key={item.key}>
              <Checkbox
                id={`${index}-status`}
                checked={!!filters.status && filters.status?.includes(item.key)}
                containerClass="mb-2"
                label={
                  <div className="flex w-full max-w-[132px] truncate">
                    {statusList[item.key as keyof typeof statusList]
                      ? statusList[item.key as keyof typeof statusList]
                      : item.key}
                  </div>
                }
                onCheckedChange={(checked) => {
                  if (checked) {
                    domainFiltersActions.set('status', item.key)
                    domainFiltersActions.setSelected('selectedFilters', 'status')
                    return
                  }
                  domainFiltersActions.removeItem('status', item.key)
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

  const filterByNameOptions = [
    {
      component: (
        <RadioGroup
          optionClass="gap-2 cursor-pointer"
          itemsClass="items-center p-2"
          textClass="!text-sm !text-subtitle"
          itens={nameOrderList}
          value={filters.selectedOrder.name}
          onChange={(order) => {
            domainFiltersActions.setOrder('name', order as string)
          }}
          className="w-full gap-0"
        />
      ),
    },
  ]

  const filterByOriginOptions = [
    {
      component: domainFilters?.data?.origin.map((item, index) => {
        if (item.count > 0) {
          return (
            <div className="flex items-center justify-between" key={item.key}>
              <Checkbox
                id={`${index}-origin`}
                checked={!!filters.origin && filters.origin?.includes(item.key)}
                containerClass="mb-2"
                label={<div className="flex w-full max-w-[132px] truncate">{item.key}</div>}
                onCheckedChange={(checked) => {
                  if (checked) {
                    domainFiltersActions.set('origin', item.key)
                    domainFiltersActions.setSelected('selectedFilters', 'origin')
                    return
                  }

                  domainFiltersActions.removeItem('origin', item.key)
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
            optionClass="gap-2 cursor-pointer"
            itemsClass="items-center p-2"
            textClass="!text-sm !text-subtitle"
            itens={createAtOrderList}
            value={filters.selectedOrder.created_at}
            onChange={(order) => {
              domainFiltersActions.setOrder('created_at', order as string)
            }}
            className="w-full gap-0"
          />
        </>
      ),
    },
  ]

  const filterByProjectOptions = [
    {
      component: domainFilters?.data?.project.map((item, index) => {
        if (item.count > 0 && item.key) {
          return (
            <div className="flex items-center justify-between" key={item.key}>
              <Checkbox
                id={`${index}-project`}
                checked={!!filters.projectId && filters.projectId?.includes(item.key)}
                containerClass="mb-2"
                label={<span className="flex w-full max-w-[132px] truncate">{item.name}</span>}
                onCheckedChange={(checked) => {
                  if (checked) {
                    domainFiltersActions.set('projectId', item.key)
                    domainFiltersActions.setSelected('selectedFilters', 'projectId')
                    return
                  }
                  domainFiltersActions.removeItem('projectId', item.key)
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

  return [
    {
      column: (
        <DropdownPortal
          options={filterByNameOptions}
          controller={filters.selectedFilters.includes('name')}
          clearButtonFunction={() => {
            domainFiltersActions.removeOrder('name')
          }}
          buttonClass="justify-between gap-2"
          removeButtonStyle={true}
        >
          <div className="flex cursor-pointer">{td.Table.domain}</div>
        </DropdownPortal>
      ),
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] rounded-md',
    },
    {
      column: (
        <DropdownPortal
          options={filterByStatusOptions}
          controller={filters.selectedFilters.includes('status')}
          clearButtonFunction={() => domainFiltersActions.remove('status', true)}
          buttonClass="flex max-w-max gap-2"
          removeButtonStyle={true}
          contentClassName="p-2"
        >
          <div className="flex cursor-pointer">{td.Table.status}</div>
        </DropdownPortal>
      ),
      className: 'max-w-[184px] min-w-[184px] sm:rounded-l-[4px] pl-8',
    },
    {
      column: (
        <DropdownPortal
          options={filterByOriginOptions}
          controller={filters.selectedFilters.includes('origin')}
          clearButtonFunction={() => domainFiltersActions.remove('origin', true)}
          buttonClass="justify-between gap-2"
          removeButtonStyle={true}
          contentClassName="p-2"
        >
          <div className="flex cursor-pointer">{td.Table.origin}</div>
        </DropdownPortal>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      column: (
        <DropdownPortal
          options={filterByProjectOptions}
          controller={filters.selectedFilters.includes('projectId')}
          clearButtonFunction={() => {
            domainFiltersActions.remove('projectId', true)
          }}
          buttonClass="justify-between gap-2"
          removeButtonStyle={true}
          contentClassName="p-2"
        >
          <div className="flex cursor-pointer">{td.Table.projectName}</div>
        </DropdownPortal>
      ),
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      column: (
        <DropdownPortal
          options={filterByCreatedAtOptions}
          controller={filters.selectedFilters.includes('created_at')}
          clearButtonFunction={() => domainFiltersActions.removeOrder('created_at')}
          buttonClass="justify-between gap-2"
          removeButtonStyle={true}
        >
          <div className="flex cursor-pointer">{td.Table.createdAt}</div>
        </DropdownPortal>
      ),
      className: 'max-w-[162px] min-w-[162px] rounded-md',
    },
  ]
}
