'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSnapshot } from 'valtio'
import { marketplaceActions } from '@/store/ducks/marketplace'
import { globalStore } from '@/store'
import { PaginationStates, SideTabItem } from '@/components/molecules'
import { Button } from '@clickmax/ui'
import { marketplaceFiltersActions } from '@/store/ducks/marketplaceFilters'
import buildPayload from '@/utils/buildPayload'

export default function Body () {
  const t = useTranslations('Marketplace.Body')
  const formatter = useFormatter()

  const [order, setOrder] = useState('default')

  const tabs = [
    { name: t('all'), value: 'default' },
    { name: t('new'), value: 'newest' },
    { name: t('mostWanted'), value: 'popular' },
    { name: t('moreAffiliates'), value: 'mostAffiliates' },
    { name: t('featuredProjects'), value: 'featuredProjects' },
    { name: t('featuredOwners'), value: 'featuredOwners' }
  ]

  const {
    marketplace: { listAll, refetch },
    marketplaceFilters
  } = useSnapshot(globalStore)

  const getMarketplaceCards = () => {
    const keys = ['column', 'order', 'funnelId', 'type']
    marketplaceFiltersActions.setPagination('page', 1)

    marketplaceActions.listAll(
      buildPayload(keys, marketplaceFilters.filters, {
        order,
        page: 1,
        perPage: marketplaceFilters.filters.perPage,
      })
    )
  }

  useEffect(() => {
    marketplaceActions.listAll({ order })
  }, [refetch, order])

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    marketplaceActions.listAll(
      buildPayload(keys, marketplaceFilters?.filters, {
        order,
        page: marketplaceFilters.filters.page,
        perPage: marketplaceFilters.filters.perPage,
      })
    )
  }, [refetch, marketplaceFilters.filters.page, marketplaceFilters.filters.perPage])

  useEffect(() => {
    marketplaceFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (marketplaceFilters.filters.refetch) {
      getMarketplaceCards()
      marketplaceFiltersActions.set('refetch', false)
    }
  }, [marketplaceFilters.filters.refetch])

  return (
    <div className='w-full flex flex-col gap-5 pt-10'>

      <div className='w-full flex justify-between gap-5 pt-10'>
        <div className='cm-box max-w-[304px] flex flex-col gap-6'>
          <p className="text-[ #363940] font-semibold text-lg leading-7">
            {t('category')}
          </p>

          <ul>
            {tabs.map((props) => {
              const { value } = props
              const selected = value === order

              return (
                <SideTabItem
                  key={value}
                  selected={selected}
                  onClick={() => {
                    if (value === order) {
                      return
                    }

                    setOrder(value)
                  }}
                  {...props}
                />
              )
            })}
          </ul>
        </div>

        <div className='w-full flex flex-col gap-7'>
          <div className='w-full flex gap-5'>
            <div className='cm-box max-w-[628px] max-h-[239px] rounded-2xl flex p-0 gap-2'>
              <div className='w-full max-w-[340px] flex flex-col gap-3 p-7'>
                <p className='text-2xl font-semibold text-primary-900'>{t('Card1.title')}</p>
                <p className='text-sm font-medium text-black-base'>{t('Card1.description')}</p>
                <Button asChild variant='outlined' className='min-w-[210px] mt-4 flex justify-center'>
                  <Link href='/partner'>
                    {t('Card1.btn')}
                  </Link>
                </Button>
              </div>
              <img src="/images/marketplace/hand.png" alt="" className='max-w-[234px] max-h-[236px]' />
            </div>
            {/* <div className='w-full max-w-[304px] max-h-[239px] flex flex-col justify-between gap-4 p-10 rounded-2xl bg-[#B3FF53]'>
              <p className='text-2xl font-semibold text-primary-900'>{t('Card2.title')}</p>
              <p className='text-sm font-medium text-black-base'>{t('Card2.description')}</p>
              <Button>{t('Card2.btn')}</Button>
            </div> */}
          </div>
          {
            listAll && listAll.data?.length > 0 && (
              <div className='w-full flex flex-wrap gap-5'>
                {
                  listAll.data?.map(project => (
                    <Link key={project?.projectId} href={`/marketplace/${project?.projectId}`}>
                      <div className='w-[304px] min-h-[540px] flex flex-col gap-6 bg-white border-2 border-gray-200 rounded-2xl p-4 cursor-pointer hover:scale-105 transition-all duration-300'>
                        <div className='max-h-[235px] min-h-[235px] flex justify-center items-center'>
                          <img src={project?.thumbnail ? project.thumbnail : '/images/marketplace/clickmax.png'} alt="" className='rounded-lg w-full max-h-[235px]' />
                        </div>
                        <div className='flex flex-col gap-6'>
                          <div>
                            <p className='text-[9px] font-semibold text-black-base'>{t('Card3.project')}</p>
                            <p className='text-lg font-semibold text-black-base capitalize truncate'>{project?.projectName}</p>
                          </div>
                          <div>
                            <p className='text-[9px] font-semibold text-black-base'>{t('Card3.productor')}</p>
                            <p className='text-sm font-semibold text-black-base capitalize truncate'>{project?.ownerName}</p>
                          </div>
                          <div>
                            <p className='text-[9px] font-semibold text-black-base'>{t('Card3.commission')}</p>
                            <span className='text-2xl font-semibold text-[#009F23] flex items-center gap-2'>{formatter.number(project?.mininumCommission, {
                              style: 'currency',
                              currency: 'BRL',
                            })}<p className='text-sm font-semibold text-black-base'>{t('Card3.sale')}</p></span>
                          </div>

                          <div className='w-full flex flex-wrap gap-2'>
                            {Object.entries(project?.content).map(([key, value]) => (
                              value && (
                                <span key={key} className='bg-gray-200 py-1 px-2 rounded-full'>
                                  <p className='text-[9px] font-semibold text-gray-700 uppercase'>
                                    {key === 'products' && project?.offersQuantity} {t(`Card3.${key}`)}
                                  </p>
                                </span>
                              )
                            ))}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                }
              </div>
            )
          }
        </div>
      </div>

      {listAll && listAll.data?.length > 0 && (
          <PaginationStates
            page={marketplaceFilters.filters.page}
            perPage={marketplaceFilters.filters.perPage}
            onChangePage={page =>
              marketplaceFiltersActions.setPagination('page', page)
            }
            onChangePerPage={perPage =>
              marketplaceFiltersActions.setPagination('perPage', perPage)
            }
            limitPages={listAll.meta.pages}
            limitItems={listAll.meta.itens}
          />
      )}
    </div>
  )
}
