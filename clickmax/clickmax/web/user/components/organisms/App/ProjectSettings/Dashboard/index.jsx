'use client'

import { globalActions, globalStore } from '@/store'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { ElevioModal } from '@/components/molecules'
import { Drawers, ElevioCategories, Modals } from '@/constants'
import Table from './Table'
import CardStep from './CardStep'
import CardBanner from './CardBanner'
import { projectActions } from '@/store/ducks/project'
import Accordion from './Accordion'
import { Button, Skeleton } from '@clickmax/ui'
import { modalActions } from '@/store/ducks/modal'
import AccordionCoProduct from './AccordionCoProduct'
import CardAffiliate from './CardAffiliate'
import CreateProductDrawer from './CreateProductDrawer'
import BannerVideoModal from '../BannerVideoModal'

export default function Dashboard () {
  const t = useTranslations('ProjectSetting.Dashboard')

  const [projectCount, setProjectCount] = useState()

  const { projectSlug } = useParams()
  const { affiliates, user: { access, profile, firstLoading }, project, domain, projectFilters, product, onboarding: { show: { data, firstLoading: onboardingLoading } } } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.filter.getDomainsUnused()
    globalActions.onboarding.show(projectSlug)
    globalActions.project.domains({ projectSlug })
    globalActions.domain.setRefetch()
    projectActions.listAll({
      page: projectFilters.filters.page,
      perPage: 100,
    })
  }, [projectSlug, domain.refetch, project.refetch])

  useEffect(() => {
    if (projectSlug) {
      const handleProjectId = async () => {
        const { response } = await projectActions.show({ projectSlug })

        if (response) {
          globalActions.product.listAll({ projectId: response?.id })
          globalActions.affiliates.showImportedProjectInfo({ id: response?.id })
          globalActions.affiliates.getConfig({ id: response?.id })

          setProjectCount(response)
        }
      }
      handleProjectId()
    }
  }, [projectSlug])

  useEffect(() => {
    globalActions.product.listCoProduct()
    globalActions.affiliates.listAll()
  }, [])

  const newProducts = product.listAll.data?.map(product => ({
    ...product,
    offers: product.offers?.map((offer) => {
      const affiliatedItem = affiliates.listAll.data?.find(item => item.offerId === offer.id) || {}
      return { ...offer, hash: affiliatedItem?.hash, offerHash: affiliatedItem?.offerHash }
    }),
    allowsAffiliation: product.offers?.some(offer => affiliates.listAll.data?.some(item => item.offerId === offer.id))
  }))

  // const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const isOutsider = access?.features?.plan_type === 'outsider'

  // const projectUrlAffiliation = `${process.env.NEXT_PUBLIC_CLICKMAX_APP_URL}/register-affiliate/${affiliates.getConfig.data?.projectId}`

  return (
    <div className="w-full flex flex-col gap-10">
      {firstLoading
        ? (
          <>
            <Skeleton className='w-full min-h-[175px] rounded-2xl' />
          </>
          )
        : (
          <div className='flex w-full justify-between bg-gray-100 rounded-2xl pl-7 pr-3 py-3 items-center border-white border-[9px]'>
            <div className='flex flex-col max-w-[50%] text-2xl font-semibold leading-[130%] -tracking-[0.24px] text-gray-900'>
              <p>{t('titleVideoBanner1')},</p>
              <p>{t('titleVideoBanner2')}</p>
            </div>
            <div className='flex max-w-[50%] items-center gap-x-[36px] justify-end text-sm font-semibold leading-[130%] -tracking-[0.28px] text-gray-900'>
              <p className='pt-9'>{t('descriptionVideoBanner')}</p>
              <img
                className='aspect-video rounded-md cursor-pointer'
                src='https://b-vz-2cdebb25-226.tv.pandavideo.com.br/4260fb85-cce0-46a8-b411-5d12a9c158f1/thumbnail.jpg'
                alt='Do zero ao funil de vendas'
                width={238}
                height={119}
                onClick={() =>
                  modalActions.open({ id: Modals.DASHBOARD_VIDEO })
                }
              />
            </div>
          </div>
          )
      }
      {firstLoading
        ? (
          <>
            <Skeleton className='w-full min-h-[292px] rounded-2xl' />
          </>
          )
        : (
          <>
            {
              access?.features?.mifge && data?.project?.setup?.funnelId
                ? (
                  <CardBanner />
                  )
                : (
                    project.show?.data?.isImported ? (<CardAffiliate />) : (<CardStep />)
                  )
            }
          </>
          )
      }
      {/* <div className='w-full flex justify-between gap-5'>
        <div className='w-full max-w-[407px] pt-8 pb-12 pl-6 pr-10 bg-white'>
          <p className='text-[22px] font-semibold text-gray-900 leading-none'>{t('invoicing')}</p>
          <span className="text-[40px] font-medium text-gray-300 pt-12 block leading-none">0</span>
        </div>
        <div className='w-full max-w-[407px] pt-8 pb-12 pl-6 pr-10 bg-white'>
          <p className='text-[22px] font-semibold text-gray-900 leading-none'>{t('sales')}</p>
          <span className="text-[40px] font-medium text-gray-300 pt-12 block leading-none">0</span>
        </div>
        <div className='w-full max-w-[407px] pt-8 pb-12 pl-6 pr-10 bg-white'>
          <p className='text-[22px] font-semibold text-gray-900 leading-none'>{t('viewPages')}</p>
          <span className="text-[40px] font-medium text-gray-300 pt-12 block leading-none">0</span>
        </div>
      </div> */}

      {
        profile?.flags?.productEnabled && newProducts?.length > 0 && (
          <div className='w-full bg-white rounded-2xl px-6 py-[32px]'>
            <div className='w-full flex justify-between items-center pb-[22px] border-b border-gray-300'>
              <p className='text-[22px] font-semibold leading-none text-gray-900'>{t('productsTitle')}</p>

              <Button onClick={() =>
                modalActions.open({
                  id: Drawers.CREATE_PRODUCT,
                })
              } className='btn-outlined font-semibold min-w-[259px]'>{t('createProduct')}</Button>

            </div>
            <Accordion items={newProducts} />
          </div>
        )
      }

      {
        profile?.flags?.coproductEnabled && product.listCoProduct.data?.length > 0 && (
          <div className='w-full bg-white rounded-2xl px-6 py-[32px]'>
            <div className='w-full flex justify-between items-center pb-[22px] border-b border-gray-300'>
              <p className='text-[22px] font-semibold leading-none text-gray-900'>{t('coproductionTitle')}</p>
            </div>
            <AccordionCoProduct items={product.listCoProduct.data} />
          </div>
        )
      }

      {/* {(profile?.flags?.affiliatesV2Enabled && affiliates.getConfig.data) && (
        <div className='w-full bg-white rounded-2xl px-6 py-[32px]'>
          <div className='w-full pb-[22px]'>
            <p className='text-[22px] font-semibold leading-none text-gray-900'>{t('linksAffiliate')}</p>
            <div className='flex gap-[120px] pt-10 pb-4'>
              <div className='flex items-center gap-4'>
                <p className='text-base font-medium text-black-base'>{t('statusAffiliate')}</p>
                <StatusBadge
                  status={affiliates.getConfig.data.isActive ? 'active' : 'inactive'}
                >
                  {t(`Status.${affiliates.getConfig.data.isActive ? 'active' : 'inactive'}`)}
                </StatusBadge>
              </div>
              <div className='flex items-center gap-4'>
                <p className='text-base font-medium text-black-base'>{t('marketplace')}</p>
                <StatusBadge
                  status={affiliates.getConfig.data.isOnMarketplace ? 'active' : 'inactive'}
                  >
                    {t(`Status.${affiliates.getConfig.data.isOnMarketplace ? 'active' : 'inactive'}`)}
                </StatusBadge>
              </div>
            </div>
          </div>
          <div className=' bg-[#F8F9FA] min-w-[537px] p-6 py-[19px] rounded-full flex gap-6 items-center justify-between'>
            <a href={projectUrlAffiliation} target='_blank' className='text-primary-500' rel="noreferrer">{projectUrlAffiliation}</a>
            <Tooltip
              message={t('copyLink')}
              side="bottom"
              open={openTooltip[0] || false}
            >
              <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(projectUrlAffiliation, 0)} />
            </Tooltip>
          </div>
        </div>
      )} */}

      {
        !isOutsider && (
          <>
            {firstLoading || onboardingLoading
              ? (
                <>
                  <Skeleton className='w-full min-h-[248px] rounded-2xl' />
                </>
                )
              : (
                  projectCount && (
                  <div className="w-full flex justify-between">
                    <div className="w-full max-w-[610px] pt-[33px] pl-6 pr-[62px] pb-[49px] bg-white rounded-2xl">
                      <div className='w-full flex justify-between'>
                        <p className="text-xl font-semibold text-gray-900">{t('pages')}</p>
                        <div className='flex items-center gap-4'>
                          <Link href={`/projects/${projectSlug}/pages`} className='text-[13px] font-semibold text-[#0000FF] underline'>
                            {t('listPage')}
                          </Link>
                          |
                          <Link href={`/projects/${projectSlug}/pages/templates`} className='text-[13px] font-semibold text-[#0000FF] underline'>
                            {t('createPage')}
                          </Link>
                        </div>
                      </div>
                      <span className="text-[40px] font-medium text-gray-300 pt-[98px] block leading-none">
                        {projectCount?.pageCount > 9 ? projectCount?.pageCount : `0${projectCount?.pageCount}`}
                      </span>
                    </div>

                    <div className="w-full max-w-[610px] pt-[33px] pl-6 pr-[62px] pb-[49px] bg-white rounded-2xl">
                      <div className='w-full flex justify-between'>
                        <p className="text-xl font-semibold text-gray-900">Funis</p>
                        <div className='flex items-center gap-4'>
                          <Link href={`/projects/${projectSlug}/funnels`} className='text-[13px] font-semibold text-[#0000FF] underline'>
                            {t('listFunnel')}
                          </Link>
                          |
                          <Link href={`/projects/${projectSlug}/funnels/templates`} className='text-[13px] font-semibold text-[#0000FF] underline'>
                            {t('createFunnel')}
                          </Link>
                        </div>
                      </div>
                      <span className="text-[40px] font-medium text-gray-300 pt-[98px] block leading-none">
                        {projectCount?.funnelCount > 9 ? projectCount?.funnelCount : `0${projectCount?.funnelCount}`}
                      </span>
                    </div>
                  </div>
                  )
                )}

            {
              project.domains?.data?.length > 0 && (
                <div className="w-full flex flex-col gap-2 pt-8 pr-6 rounded-2xl bg-white">
                  <p className="text-[22px] font-semibold text-black-base pl-6">{t('domains')}</p>
                  <Table />
                </div>
              )
            }
          </>
        )
      }

      <ElevioModal category="Projetos" categoryId={ElevioCategories.PROJECT} className="mt-20" />
      <CreateProductDrawer />
      <BannerVideoModal />
    </div>
  )
}
