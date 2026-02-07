'use client'

import { globalActions, globalStore } from '@/store'
import {
  Button,
  Skeleton,
  Input,
  StatisticsBadge,
  StatisticsBox,
  Tabs,
  Dropdown,
  DropdownItem
} from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { Fragment, useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import Table from '../Table'
import SummaryDrawer from '../SummaryDrawer'
import { Drawers } from '@/constants'
import { salesActions } from '@/store/ducks/sales'
import buildPayload from '@/utils/buildPayload'
import RefundModal from '../RefundModal'
import { modalActions } from '@/store/ducks/modal'
import WithDrawDrawer from '../WithDrawDrawer'
import { salesFiltersActions } from '@/store/ducks/salesFilters'
import CancelSubscriptionModal from '../CancelSubscriptionModal'
import TableSubscriptions from '../TableSubscriptions'
import { RadioGroup } from '@/components/molecules'
import { Icons } from '@/components/atoms'

export default function Body () {
  const t = useTranslations('Sales.Products.Body')
  const t2 = useTranslations('Sales.Products.Summary')

  const {
    sales: { showDashboard, showListDashboard, dashboardFilters },
    salesFilters,
  } = useSnapshot(globalStore)

  const [selectedTable, setSelectedTable] = useState('products')

  useEffect(() => {
    const keys = ['range', 'productId', 'client', 'status']
    salesFiltersActions.resetSingleFilter('selectedFilters')
    salesFiltersActions.resetSingleFilter('order')
    salesFiltersActions.resetSingleFilter('column')
    salesActions.getDashboardList({
      table: selectedTable,
      ...buildPayload(keys, salesFilters.filters, {
        page: salesFilters.filters.page,
        perPage: salesFilters.filters.perPage,
        range: salesFilters.filters.range
      })
    })
  }, [
    salesFilters.filters.range,
    salesFilters.filters.productId,
    salesFilters.filters.status,
    salesFilters.filters.client,
    salesFilters.filters.page,
    salesFilters.filters.perPage,
    selectedTable])

  useEffect(() => {
    salesFiltersActions.setPagination(0)
  }, [selectedTable])

  useEffect(() => {
    const keys = ['range', 'productId', 'client', 'status']

    globalActions.sales.getDashboard({
      filters: buildPayload(keys, salesFilters.filters, {
        range: salesFilters.filters.range
      })
    })
    globalActions.seller.getSeller()
  }, [
    salesFilters.filters.range,
    salesFilters.filters.productId,
    salesFilters.filters.status,
    salesFilters.filters.client,])

  useEffect(() => {
    salesActions.getDashboardFilters()
  }, [])

  const format = useFormatter()

  const calculateBadgeType = (percent) => {
    switch (true) {
      case percent > 0:
        return 'ascendent'
      case percent < 0:
        return 'descendent'
      default:
        return 'neutral'
    }
  }

  const filters = {
    Dates: [
      {
        id: 'month',
        title: t('Header.month')
      },
      {
        id: 'twoWeeks',
        title: t('Header.twoWeeks')
      },
      {
        id: 'oneWeek',
        title: t('Header.oneWeek')
      },
      {
        id: 'yesterday',
        title: t('Header.yesterday')
      },
      {
        id: 'today',
        title: t('Header.today')
      },
      {
        id: 'all',
        title: t('Header.all')
      },
    ],
    Projects: [
      {
        id: 'filterProject',
        title: t('Header.filterProject')
      }
    ]
  }

  const byStatus = [
    {
      title: t('Statistics.subtitle1'),
      value: showDashboard.data?.byStatus?.all?.value,
      rate: showDashboard.data?.byStatus?.all?.percentage
    },
    {
      title: t('Statistics.subtitle2'),
      value: showDashboard.data?.byStatus?.paid?.value,
      rate: showDashboard.data?.byStatus?.paid?.percentage
    },
    {
      title: t('Statistics.subtitle3'),
      value: showDashboard.data?.byStatus?.pending?.value,
      rate: showDashboard.data?.byStatus?.pending?.percentage
    },
    {
      title: t('Statistics.subtitle4'),
      value: showDashboard.data?.byStatus?.refunded?.value,
      rate: showDashboard.data?.byStatus?.refunded?.percentage
    },
    {
      title: t('Statistics.subtitle5'),
      value: showDashboard.data?.byStatus?.canceled?.value,
      rate: showDashboard.data?.byStatus?.canceled?.percentage
    },
    {
      title: t('Statistics.subtitle6'),
      value: showDashboard.data?.byStatus?.chargedBack?.value,
      rate: showDashboard.data?.byStatus?.chargedBack?.percentage
    },
    {
      title: t('Statistics.subtitle7'),
      value: showDashboard.data?.byStatus?.failed?.value,
      rate: showDashboard.data?.byStatus?.failed?.percentage
    },
    {
      title: t('Statistics.subtitle8'),
      value: showDashboard.data?.byStatus?.canceledSubscription?.value,
      rate: showDashboard.data?.byStatus?.canceledSubscription?.percentage
    },
  ]

  const [order, setOrder] = useState('month')
  const [project, setProject] = useState('filterProject')
  const [status, setStatus] = useState('all')
  const [product, setProduct] = useState('filterProduct')

  const productList = [
    { id: '', title: t('Header.filterProduct') },
    ...(dashboardFilters.data?.products?.map(product => ({
      id: product.id,
      title: product.name,
    })) || []),
  ]

  const renderTable = () => {
    if (selectedTable === 'subscriptions') {
      return <TableSubscriptions />
    }

    return <Table table={selectedTable} />
  }

  if (showListDashboard.firstLoading || showDashboard.firstLoading) {
    return (
      <div className='w-full flex flex-col gap-8'>
        <Skeleton className='w-full h-[48px] rounded-[4px]' />
        <div className='cards-container-cols-3'>
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
        </div>
        <Skeleton className='w-full h-[292px] rounded-[4px]' />
        <div className='w-full flex justify-start gap-6'>
          <Skeleton className='w-full h-[292px] rounded-[4px]' />
          <Skeleton className='w-full max-w-[625px] h-[292px] rounded-[4px]' />
        </div>
        <Skeleton className='w-full h-[1068px] rounded-[4px]' />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-8'>
      <div className='w-full flex px-6 gap-8'>
        <p className='text-2xl font-semibold text-primary-900'>{t('title')}</p>
      </div>
      <div className='flex gap-4 px-6 flex-wrap lg:flex-nowrap'>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <Button
              variant="outlined"
              className="flex items-center gap-2 max-h-[36px] min-w-[170px] justify-between"
            >
              <Icons.Calender className='fill-black-base' /> <p>{t(`Header.${order}`)}</p> <Icons.ArrowDown width={12} height={12} className='stroke-gray-400' />
            </Button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              sideOffset={10}
              align={'center'}
              className="rounded-2xl min-w-[200px] z-[200] p-0 gap-0"
            >
              <DropdownItem>
                <RadioGroup
                  optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                  itemsClass="items-center justify-center"
                  textClass="!text-sm leading-[150%] font-medium text-black-base"
                  itens={filters.Dates}
                  value={order}
                  onChange={(order) => {
                    salesFiltersActions.setFilter('range', order)
                    setOrder(order)
                  }}
                  className="w-full gap-0"
                ></RadioGroup>
              </DropdownItem>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <Button
              variant="outlined"
              className="flex items-center gap-2 max-h-[36px] justify-between"
            >
              <p>{t(`Header.${project}`)}</p>  <Icons.ArrowDown width={12} height={12} className='stroke-gray-400' />
            </Button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              sideOffset={10}
              align={'center'}
              className="rounded-2xl min-w-[200px] z-[200] p-0 gap-0"
            >
              <DropdownItem>
                <RadioGroup
                  optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                  itemsClass="items-center justify-center"
                  textClass="!text-sm leading-[150%] font-medium text-black-base"
                  itens={filters.Projects}
                  value={project}
                  onChange={(project) => {
                    setProject(project)
                  }}
                  className="w-full gap-0"
                ></RadioGroup>
              </DropdownItem>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <Button
              variant="outlined"
              className="flex items-center gap-2 max-h-[36px] min-w-[150px] justify-between"
            >
              <p>{t2(`Status.${status}`)}</p> <Icons.ArrowDown width={12} height={12} className='stroke-gray-400' />
            </Button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              sideOffset={10}
              align={'center'}
              className="rounded-2xl min-w-[240px] z-[200] p-0 gap-0"
            >
              <DropdownItem>
                <RadioGroup
                  optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                  itemsClass="items-center justify-center"
                  textClass="!text-sm leading-[150%] font-medium text-black-base"
                  itens={dashboardFilters.data?.status.map(status => ({ id: status.id, title: t2(`Status.${status.name}`) }))}
                  value={status}
                  onChange={(status) => {
                    salesFiltersActions.setFilter('status', status)
                    setStatus(status)
                  }}
                  className="w-full gap-0"
                ></RadioGroup>
              </DropdownItem>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
        <Dropdown.Root>
          <Dropdown.Trigger>
            <Button
              variant="outlined"
              className="flex items-center gap-2 min-w-[180px] max-h-[36px] justify-between"
            >
              <p>{dashboardFilters.data.products.find(prod => prod.id === product)?.name || t('Header.filterProduct')}</p> <Icons.ArrowDown width={12} height={12} className='stroke-gray-400' />
            </Button>
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content
              sideOffset={10}
              align={'center'}
              className="rounded-2xl min-w-[270px] z-[200] p-0 gap-0"
            >
              <DropdownItem>
                <RadioGroup
                  optionClass="gap-2 flex w-full gap-x-6 items-center px-5 py-4 hover:bg-gray-100 rounded-2xl cursor-pointer"
                  itemsClass="items-center justify-center"
                  textClass="!text-sm leading-[150%] font-medium text-black-base"
                  itens={productList}
                  value={product}
                  onChange={(product) => {
                    salesFiltersActions.setFilter('productId', product)
                    setProduct(product)
                  }}
                  className="w-full gap-0 max-h-[400px] overflow-auto"
                ></RadioGroup>
              </DropdownItem>
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
        <div className='relative'>
          <Input.Field
            className='w-full min-w-[182px] max-w-[182px] max-h-[36px]'
            id='name'
            placeholder={t('Header.filterClient')}
            onBlur={(e) => {
              salesFiltersActions.setFilter('client', e.target.value)
            }}
          />
        </div>
      </div>
      <div className='cards-container-cols-3'>
        <StatisticsBox.Assembled
          badgeType={calculateBadgeType(showDashboard.data?.sales?.percentage || 0)}
          rate={showDashboard.data?.sales?.percentage || 0}
          subtitle={<Fragment className='text-gray-500 font-medium text-xs'>{t(`Cards.${salesFilters.filters.range}`)}</Fragment>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title1')}
            </div>
          }
          value={showDashboard.data?.sales?.value || 0}
        />
        <StatisticsBox.Assembled
          badgeType={calculateBadgeType(showDashboard.data?.canceled?.percentage || 0)}
          rate={showDashboard.data?.canceled?.percentage || 0}
          subtitle={<Fragment className='text-gray-500 font-medium text-xs'>{t(`Cards.${salesFilters.filters.range}`)}</Fragment>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title2')}
            </div>
          }
          value={showDashboard.data?.canceled?.value || 0}
        />
        <StatisticsBox.Assembled
          badgeType={calculateBadgeType(showDashboard.data?.earnings?.percentage || 0)}
          rate={showDashboard.data?.earnings?.percentage || 0}
          subtitle={<Fragment className='text-gray-500 font-medium text-xs'>{t(`Cards.${salesFilters.filters.range}`)}</Fragment>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title3')}
            </div>
          }
          value={format.number((showDashboard.data?.earnings?.value / 100) || 0, {
            style: 'currency',
            currency: 'BRL',
          })}
        />
      </div>

      <div className='w-full flex justify-between cm-box'>
        <p className='text-lg font-semibold text-black-base'>{t('Statistics.title')}</p>
        <div className='w-full max-w-[900px] flex flex-wrap gap-y-10'>
          {
            byStatus.map((stats, index) => (
              <div key={stats.title} className={`w-full max-w-[225px] ${index < 4 ? 'border-b border-gray-300 pb-10' : ''}`}>
                <div className='w-full max-w-[190px] flex flex-col gap-5'>
                  <p className='text-sm font-semibold text-gray-900 leading-none'>{stats.title}</p>
                  <p className='text-2xl font-semibold text-gray-900 leading-none'>{stats.value}</p>
                  <div className='w-full flex justify-between items-center'>
                    <StatisticsBadge type={calculateBadgeType(stats?.percentage || 0)} rate={stats.rate} />
                    <p className='text-gray-400 font-semibold text-sm leading-none'>{t(`Statistics.${salesFilters.filters.range}`)}</p>

                  </div>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      <div className='w-full flex justify-start gap-6'>
        {/* <div className='w-full flex justify-between rounded-2xl p-6 pb-9 bg-white'>
          <div className='w-full max-w-[351px] flex flex-col justify-between'>
            <div>
              <p className='text-lg font-semibold leading-none text-gray-900'>{t('Wallet.title1')}</p>
              <p className='text-[32px] font-semibold text-black-base pt-[34px] leading-none'>39%</p>
            </div>
            <div className='w-full flex flex-col gap-2'>
              <div className='w-full flex justify-between'>
                <p className='text-sm font-medium text-gray-500'>60,29% (R$150,736)</p>
                <p className='text-sm font-medium text-gray-500'>R$250,000</p>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-2.5">
                <div className="bg-[#12B76A] h-2.5 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
          </div>
          <Image width={83} height={71} src='/images/sales/badge-fundador.png' className='max-h-[71px]' />
        </div> */}
        <div className='w-full max-w-[625px] flex flex-col items-end rounded-2xl p-6 pb-9 bg-success-minus'>
          <div className='w-full flex justify-between'>
            <p className='text-lg font-semibold text-black-base'>{t('Wallet.title2')}</p>
            <p className='text-sm font-semibold text-black-base'>{t('Wallet.title3')}</p>
          </div>
          <p className='text-[32px] font-semibold text-black-base mt-9 mb-14'>{format.number((showDashboard.data?.balance / 100) || 0, {
            style: 'currency',
            currency: 'BRL',
          })}</p>
          <Button disabled={!showDashboard.data?.balance} onClick={() => modalActions.open({ id: Drawers.WITHDRAW_SALES })} className='min-w-[259px]'>{t('Wallet.make')}</Button>
        </div>
      </div>
      <div className={'tabs-container'}>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={selectedTable === 'products'}>
            <Button className='bg-transparent' onClick={() => {
              salesFiltersActions.setPagination('page', 1)
              setSelectedTable('products')
            }}>{t('singleProducts')}</Button>
          </Tabs.TabItem>
          <Tabs.TabItem active={selectedTable === 'subscriptions'}>
            <Button className='bg-transparent' onClick={() => {
              salesFiltersActions.setPagination('page', 1)
              setSelectedTable('subscriptions')
            }}>{t('recurrences')}</Button>
          </Tabs.TabItem>
          <Tabs.TabItem active={selectedTable === 'affiliates'}>
            <Button className='bg-transparent' onClick={() => {
              salesFiltersActions.setPagination('page', 1)
              setSelectedTable('affiliates')
            }}>{t('affiliate')}</Button>
          </Tabs.TabItem>
        </Tabs.TabsGroup>
      </div>
      {showListDashboard.firstLoading || showListDashboard.isLoading
        ? (
          <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          )
        : (
            renderTable()
          )
      }
      <SummaryDrawer />
      <WithDrawDrawer />
      <RefundModal />
      <CancelSubscriptionModal />
    </div>
  )
}
