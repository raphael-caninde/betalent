'use client'

import { DropdownPortal, StatusBadge, TooltipIcon } from '@/components/atoms'
import { PaginationStates, RadioGroup, Table as TablePrimitive } from '@/components/molecules'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { salesActions } from '@/store/ducks/sales'
import { salesFiltersActions } from '@/store/ducks/salesFilters'
import buildPayload from '@/utils/buildPayload'
import { Icons } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Table ({ table }) {
  const t = useTranslations('Sales.Products.Body')
  const t2 = useTranslations('Sales.Products.Summary')

  const format = useFormatter()

  const { salesFilters, sales: { showListDashboard } } = useSnapshot(globalStore)

  const getSalesList = () => {
    const keys = ['column', 'order', 'range', 'productId', 'client', 'status']
    salesFiltersActions.setPagination('page', 1)

    salesActions.getDashboardList({ table, ...buildPayload(keys, salesFilters.filters, { page: salesFilters.filters.page, perPage: salesFilters.filters.perPage }) })
  }

  const formattedRows = showListDashboard.data?.map((sale) => {
    let liquid = 0

    if (table !== 'affiliates') {
      const totalCoproduction = sale.coproductions?.reduce((acc, coproduction) => acc + coproduction.amount, 0)
      const totalAffiliate = sale.affiliation?.amount || 0
      liquid = sale.value - totalCoproduction - totalAffiliate - sale.clickmaxFee
    } else {
      liquid = sale.affiliateValue
    }

    return [
      {
        item: (
          <div className='w-full'>
            <p className='text-sm font-medium text-black-base'>
              {format.dateTime(new Date(sale.createdAt), {
                year: 'numeric',
                month: 'numeric',
                day: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
              })}
            </p>
          </div>
        ),
      },
      {
        item: (
        <div className='w-full'>
          <p className='text-sm font-medium text-black-base'>
            {sale.name}
          </p>
          <p className='text-sm font-medium text-gray-500'>{sale.email}</p>
        </div>
        ),
      },
      {
        item: <StatusBadge status={sale.status}>{t2(`Status.${sale.status}`)}</StatusBadge>,
      },
      {
        item: (
          <div className='w-full'>
            <p className='text-sm font-medium text-black-base'>{sale.product}</p>
            {sale.orderBumps?.length > 0 && (
              <p className='text-sm font-medium text-gray-500'>
                {sale.orderBumps.join(' + ')}
              </p>
            )}
          </div>
        ),
      },
      // {
      //   item: <p className='text-sm font-medium text-black-base'>{format.number((sale.value / 100) || 0, {
      //     style: 'currency',
      //     currency: 'BRL',
      //   })}</p>,
      // },
      {
        item: <p className='text-sm font-medium text-black-base'>{format.number((liquid / 100) || 0, {
          style: 'currency',
          currency: 'BRL',
        })}</p>,
      },
      {
        item: (
          <div className='w-full'>
            <p className='text-sm font-medium text-black-base'>{sale.gateway}</p>
          </div>
        ),
      },
    ]
  })

  const dateOrderList = [
    {
      id: 'asc',
      title: t('Order.dateAsc'),
    },
    {
      id: 'desc',
      title: t('Order.dateDesc'),
    },
  ]

  // const amountOrderList = [
  //   {
  //     id: 'asc',
  //     title: t('Order.amountAsc'),
  //   },
  //   {
  //     id: 'desc',
  //     title: t('Order.amountDesc'),
  //   },
  // ]

  const nameOrderList = [
    {
      id: 'asc',
      title: t('Order.nameAsc'),
    },
    {
      id: 'desc',
      title: t('Order.nameDesc'),
    },
  ]

  const filterByDateOptions = [
    {
      component: (
        <>
          <RadioGroup
            optionClass="mb-0 gap-2 cursor-pointer p-2"
            itemsClass="items-center justify-center"
            textClass="!text-sm !text-subtitle"
            itens={dateOrderList}
            value={salesFilters.filters.selectedOrder.createdAt}
            onChange={(order) => {
              salesFiltersActions.setOrder('createdAt', order)
            }}
            className="w-full"
          ></RadioGroup>
        </>
      ),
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
            value={salesFilters.filters.selectedOrder.name}
            onChange={(order) => {
              salesFiltersActions.setOrder('name', order)
            }}
            className="w-full"
          ></RadioGroup>
        </>
      ),
    },
  ]
  // const filterByAmountOptions = [
  //   {
  //     component: (
  //       <>
  //         <RadioGroup
  //           optionClass="mb-0 gap-2 cursor-pointer p-2"
  //           itemsClass="items-center justify-center"
  //           textClass="!text-sm !text-subtitle"
  //           itens={amountOrderList}
  //           value={salesFilters.filters.selectedOrder.amount}
  //           onChange={(order) => {
  //             salesFiltersActions.setOrder('amount', order)
  //           }}
  //           className="w-full"
  //         ></RadioGroup>
  //       </>
  //     ),
  //   },
  // ]

  const options = showListDashboard.data?.map((sale) => {
    if (table === 'affiliates') {
      return []
    }
    const settingsOption = {
      icon: (
        <TooltipIcon title={t('setting')}>
          <Icons.Settings
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('setting'),
      payload: {
        id: Drawers.SUMMARY_SALES,
        info: {
          id: sale.id,
          ...sale,
          type: 'product'
        }
      },
    }

    return [settingsOption]
  })

  useEffect(() => {
    if (salesFilters.filters.refetch) {
      getSalesList()
      salesFiltersActions.set('refetch', false)
    }
  }, [salesFilters.filters.refetch])

  const columns = [
    {
      column: (
        <DropdownPortal
        options={filterByDateOptions}
        controller={salesFilters.filters.selectedFilters.includes('createdAt')}
        closeFunction={() => salesFiltersActions.removeOrder('createdAt')}
        clearButtonFunction={() =>
          salesFiltersActions.remove('selectedFilters', 'createdAt', true)
        }
        confirmButtonFunction={() => {
          salesFiltersActions.setSelected('selectedFilters', 'createdAt')
          getSalesList()
        }}
        buttonClass='max-w-max gap-2 flex'
      >
        <div className="flex cursor-pointer">{t('Table.date')}</div>
      </DropdownPortal>
      )
    },
    {
      column: (
        <DropdownPortal
        options={filterByNameOptions}
        controller={salesFilters.filters.selectedFilters.includes('name')}
        closeFunction={() => salesFiltersActions.removeOrder('name')}
        clearButtonFunction={() =>
          salesFiltersActions.remove('selectedFilters', 'name', true)
        }
        confirmButtonFunction={() => {
          salesFiltersActions.setSelected('selectedFilters', 'name')
          getSalesList()
        }}
        buttonClass='max-w-max gap-2 flex'
      >
        <div className="flex cursor-pointer">{t('Table.client')}</div>
      </DropdownPortal>
      )
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('Table.invoice')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('Table.product')}</p>
    },
    // {
    //   column: (
    //     <DropdownPortal
    //     options={filterByAmountOptions}
    //     controller={salesFilters.filters.selectedFilters.includes('amount')}
    //     closeFunction={() => salesFiltersActions.removeOrder('amount')}
    //     clearButtonFunction={() =>
    //       salesFiltersActions.remove('selectedFilters', 'amount', true)
    //     }
    //     confirmButtonFunction={() => {
    //       salesFiltersActions.setSelected('selectedFilters', 'amount')
    //       getSalesList()
    //     }}
    //     buttonClass='max-w-max gap-2 flex'
    //   >
    //     <div className="flex cursor-pointer">{t('Table.price')}</div>
    //   </DropdownPortal>
    //   )
    // },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('Table.liquid')}</p>
    },
    {
      column: <p className='text-xs font-medium text-gray-900'>{t('Table.gateway')}</p>
    },
  ]

  return (
    <div>
      {!formattedRows || formattedRows.length < 1
        ? (
          <div className='flex flex-col w-full pt-[60px] px-3 pb-[160px] bg-white border-t border-gray-200 justify-center items-center text-center'>
            <div className='mt-4 mb-10 gap-6 flex max-w-[292px] flex-col text-center'>
              <p className='text-black-base font-semibold text-lg leading-[120%] -tracking-[0.36px]'>{t('emptyTable')}</p>
              <p className='text-gray-500 font-medium text-sm leading-[120%] -tracking-[0.7px]'>{t('emptyTableDescription')}</p>
            </div>
          </div>
          )
        : (
        <>
          <div className='w-full justify-between bg-white p-6 border-b border-gray-100'>
          <p className='text-lg font-semibold text-black-base'>{t('Table.title')}</p>
          </div>
          <TablePrimitive columns={columns} rows={formattedRows} options={options} isImage/>
        </>
          )}

      {showListDashboard.data && showListDashboard.data.length > 0 && (
        <PaginationStates
          page={salesFilters.filters.page}
          perPage={salesFilters.filters.perPage}
          onChangePage={page =>
            salesFiltersActions.setPagination('page', page)
          }
          onChangePerPage={perPage =>
            salesFiltersActions.setPagination('perPage', perPage)
          }
          limitPages={showListDashboard.meta.pages}
          limitItems={showListDashboard.meta.itens}
        />
      )}
    </div>
  )
}
