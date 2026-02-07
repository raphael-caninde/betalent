'use client'

import { PaginationStates, Table as TablePrimitive } from '@/components/molecules'
import { useTranslations } from 'next-intl'

import { globalStore } from '@/store'
import { leadsFiltersActions, leadsFiltersStore } from '@/store/ducks/leadsFilters'
import { Button, Icons } from '@clickmax/ui'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useSnapshot } from 'valtio'

export default function Table ({ rows, options }) {
  const t = useTranslations('ListDetails.Body')

  const { listId } = useParams()

  const { leads } = useSnapshot(globalStore)

  // Será usado, aguardando implementação de ordenação no backend
  // const getLeadsList = () => {
  //   leadsFiltersActions.setPagination('page', 1)
  //   leadsActions.searchLeadsByFilter(
  //     {
  //       filter: lists.show.data?.filter,
  //       page: leadsFilters.filters.page,
  //       perPage: leadsFilters.filters.perPage,
  //     }
  //   )
  // }

  // const nameOrderList = [
  //   {
  //     id: 'ASC',
  //     title: t('asc'),
  //   },
  //   {
  //     id: 'DESC',
  //     title: t('desc'),
  //   },
  // ]

  // Será usado, aguardando implementação de ordenação no backend
  // const filterByNameOptions = [{
  //   component: <>
  //     <RadioGroup
  //       optionClass='mb-0 gap-2 cursor-pointer p-2'
  //       itemsClass='items-center justify-center'
  //       textClass='!text-sm !text-subtitle'
  //       itens={nameOrderList}
  //       value={leadsFilters.filters.selectedOrder.full_name}
  //       onChange={(order) => {
  //         leadsFiltersActions.setOrder('full_name', order)
  //       }}
  //       className="w-full"
  //     ></RadioGroup>
  //   </>
  // }]

  const columns = [
    {
      column:
      // Será usado, aguardando implementação de ordenação no backend
      // <DropdownPortal
      //   options={filterByNameOptions}
      //   controller={leadsFilters.filters.selectedFilters.includes('full_name')}
      //   closeFunction={() => leadsFiltersActions.removeOrder('full_name')}
      //   clearButtonFunction={() => leadsFiltersActions.remove('selectedFilters', 'full_name', true)}
      //   confirmButtonFunction={() => {
      //     leadsFiltersActions.setSelected('selectedFilters', 'full_name')
      //     getLeadsList()
      //   }}
      //   buttonClass='flex gap-2'
      // >
      // </DropdownPortal>
        <div className='flex cursor-pointer'>
          {t('Table.leads')}
        </div>
    },
    // {
    //   column: t('Table.link')
    // },
    {
      column: t('Table.telephone')
    },
    {
      column:
        <div className='flex cursor-pointer'>
          {t('Table.date')}
        </div>
    },
    {
      column:
        <div className='flex cursor-pointer'>
          {t('Table.project')}
        </div>
    },
    {
      column: t('Table.engagement')
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} />

      {rows && rows.length < 1 &&
        <div className='flex flex-col w-full pt-[60px] px-3 pb-[160px] bg-white border-t border-gray-200 justify-center items-center text-center'>
        <div className='p-3 flex item-center justify-center border border-gray-200 rounded-xl'>
          <Icons.Leads width={24} height={24} />
        </div>
        <div className='mt-4 mb-10 gap-6 flex max-w-[292px] flex-col text-center'>
          <p className='text-black-base font-semibold text-lg leading-[120%] -tracking-[0.36px]'>{t('emptyLeads')}</p>
          <p className='text-gray-500 font-medium text-sm leading-[120%] -tracking-[0.7px]'>{t('emptyLeadsDescription')}</p>
        </div>
        <Button
          asChild
          variant='outlined'
          size='large'
          className='min-w-[289px]'>
            <Link href={`/leads/list/${listId}/edit`}>
              {t('editList')}
            </Link>
        </Button>
      </div>
      }

      {leads.detailsLeadsList && leads.detailsLeadsList.data?.length > 0 && (
        <PaginationStates
          page={leadsFiltersStore.filters.page}
          perPage={leadsFiltersStore.filters.perPage}
          onChangePage={page =>
            leadsFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            leadsFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={leads.detailsLeadsList.meta.pages}
          limitItems={leads.detailsLeadsList.meta.itens}
        />
      )}
    </div>
  )
}
