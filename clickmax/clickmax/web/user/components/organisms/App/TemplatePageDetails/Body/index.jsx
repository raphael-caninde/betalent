'use client'

import { globalActions, globalStore } from '@/store'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { TemplatePageCard, ElevioModal } from '@/components/molecules'
import { Drawers, Modals, ElevioCategories } from '@/constants'
import { useTranslations } from 'next-intl'
import { Button, Skeleton } from '@clickmax/ui'
import Preview from '../../TemplatesPage/Preview'
import CreatePageDrawer from '../CreatePageDrawer'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { pageFilters } from '@clickmax/config'
import { cn } from '@/utils/classnames'
import { Icons } from '@/components/atoms'

export default function Body () {
  const router = useRouter()
  const t2 = useTranslations('DetailsTemplates')

  const { projectSlug, templateId } = useParams()
  const [selectedTemplateInfo, setSelectedTemplateInfo] = useState()

  const { page } = useSnapshot(globalStore)
  const { product: { listInternalProducts } } = useSnapshot(globalStore)
  const { user: { access } } = useSnapshot(globalStore)

  const category = page.showInfo.data?.category
  const isTemplateBasic = !category || category === 'basic'
  const isTemplatePremium = category === 'premium'
  const isTemplateSpecial = category === 'special'

  const premiumPlans = ['teams', 'business', 'enterprise']

  const hasAccessToPremium = isTemplatePremium && (premiumPlans.includes(access?.mainPlanType || '') || access?.legacy)

  const hasAccessToSpecial = isTemplateSpecial &&
    page.showInfo.data?.productIds &&
    page.showInfo.data?.productIds.length > 0 &&
    listInternalProducts.data.find(product => product.id === page.showInfo.data?.productIds[0])?.id === access?.productId

  const canUseTemplate = isTemplateBasic || hasAccessToPremium || hasAccessToSpecial

  const isLoading = [
    page.listTemplates.isLoading,
    page.listTemplatesV2.isLoading,
    page.showInfo.isLoading,
  ].some(Boolean)

  const templatePagesT = useTranslations('TemplatePages')
  const pagesRecreateT = useTranslations('Pages.Recreate')

  useEffect(() => {
    globalActions.page.listTemplates()
    globalActions.product.listInternalProducts()
    globalActions.user.getProfile()
  }, [])

  useEffect(() => {
    if (page.listTemplates.data.length > 0) {
      const selectedTemplate = page.listTemplates.data.find(page => page.id === templateId)
      setSelectedTemplateInfo(selectedTemplate)
    }
  }, [page.listTemplates])

  useEffect(() => {
    if (selectedTemplateInfo) {
      globalActions.page.showInfo({ pageId: selectedTemplateInfo?.id })
    }
  }, [selectedTemplateInfo])

  useEffect(() => {
    globalActions.page.listTemplatesV2({
      perPage: 10,
      isTemplate: true,
      type: [selectedTemplateInfo?.type],
    })
  }, [selectedTemplateInfo])

  function handleUseTemplate () {
    modalActions.open({ id: Drawers.CREATE_PAGE })
  }

  function handleUpgradePlan () {
    if (isTemplatePremium) {
      router.push('/plans')
    } else if (isTemplateSpecial) {
      router.push('https://bilhon.typeform.com/to/s7sj8Onf')
    }
  }

  function handleSelectTemplate (templateId) {
    router.push(`/projects/${projectSlug}/pages/templates/${templateId}`)
  }

  function handlePreview (page) {
    globalActions.modal.open({ id: Modals.PAGE_PREVIEW, info: page })
  }

  if (isLoading) {
    return (
      <Skeleton className='w-full h-screen flex justify-center items-center rounded-3xl'/>
    )
  }

  return (
    <div className='flex flex-col items-center gap-8 w-full pt-12'>
      <div className='w-full flex justify-between gap-6'>
        <div className='w-full flex flex-col items-start gap-12 px-5'>
          <div className='flex flex-col items-start self-stretch gap-8'>
            <div className='flex items-center gap-2'>
              <div className='flex w-8 h-8 flex-col justify-center items-center rounded-[26px] bg-primary-800'>
                <Icons.CXLetters width={20} height={10}/>
              </div>

              <span className='text-sm font-medium text-black-base leading-[140%] -tracking-[0.07px]'>
                {`${templatePagesT('TemplateDetails.templateOwner')} Clickmax`}
              </span>
            </div>

            <p className='text-sm font-medium text-gray-800 leading-[140%]'>
              {
                page.showInfo.data?.description
              }
            </p>
          </div>

          <div className='flex w-full flex-col items-start gap-8 px-8 py-6 self-stretch bg-white rounded-2xl'>
            <div className={cn('flex items-center justify-center gap-2 rounded-md p-2',
              isTemplatePremium && 'bg-[#EEE9FF]',
              isTemplateSpecial && 'bg-[#A3FEFE]'
            )}>
              {isTemplatePremium && (
                <Image
                  src={'/images/template-premium.png'}
                  alt={'Template Premium'}
                  quality={100}
                  width={15}
                  height={15}
                  priority
                  className="object-cover"
                />
              )}

              {isTemplateSpecial && (
                <Image
                  src={'/images/template-exclusive.png'}
                  alt={'Template Special'}
                  quality={100}
                  width={15}
                  height={15}
                  priority
                  className="object-cover"
                />
              )}

              {isTemplateBasic && (
                <span className='text-sm font-bold text-black-base leading-[140%] tracking-[0.28px] uppercase'>
                  {templatePagesT('TemplateDetails.Category.basic')}
                </span>
              )}

              {(isTemplatePremium || isTemplateSpecial) && (
                <span
                  className={cn(
                    'text-sm font-bold leading-[140%] tracking-[0.28px] uppercase',
                    isTemplatePremium ? 'text-primary-800' : 'text-[#011F1F]'
                  )}
                >
                  {templatePagesT(`TemplateDetails.Category.${category}.title`)}
                </span>
              )}
            </div>

            {isTemplatePremium && (
              <p className='flex w-full text-gray-800 text-sm font-medium leading-[140%]'>
                {access?.mainPlanType === 'personal'
                  ? templatePagesT('TemplateDetails.Category.premium.restrictedDescription')
                  : templatePagesT('TemplateDetails.Category.premium.grantedDescription')}
              </p>
            )}

            {page.showInfo.data?.productIds && page.showInfo.data?.productIds.length > 0 && isTemplateSpecial && (
              <p className="flex w-full text-gray-800 text-sm font-medium leading-[140%]">
                {
                  listInternalProducts.data.find(product => product.id === page.showInfo.data?.productIds[0])?.id === access?.productId
                    ? (
                  <>
                    {`${templatePagesT('TemplateDetails.Category.special.grantedDescription1')} ${listInternalProducts.data.find(product => product.id === page.showInfo.data?.productIds[0])?.name} ${templatePagesT('TemplateDetails.Category.special.grantedDescription2')}`}
                  </>
                      )
                    : (
                        <>
                          {`${templatePagesT('TemplateDetails.Category.special.restrictedDescription')} ${listInternalProducts.data.find(product => product.id === page.showInfo.data?.productIds[0])?.name}`}
                        </>
                      )
                }
              </p>
            )}

            <div className='w-full flex justify-start items-start gap-4'>
              <Button
                onClick={canUseTemplate ? handleUseTemplate : handleUpgradePlan}
                className='min-w-[256px]'
              >
                {canUseTemplate
                  ? templatePagesT('TemplateDetails.useButton')
                  : isTemplatePremium
                    ? templatePagesT('TemplateDetails.upgradeButton')
                    : templatePagesT('TemplateDetails.purchaseButton')
                }
              </Button>

              <div
                onClick={() => handlePreview(page.showInfo.data)}
                className='flex w-10 h-10 items-center justify-center rounded-full border border-gray-400 cursor-pointer'
              >
                <Icons.Eye height={20} width={20} className='stroke-primary-500'/>
              </div>
            </div>
          </div>

          <div className='flex flex-col items-start self-stretch gap-8'>
            <div className='flex flex-col gap-4'>
              <span className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08]'>
                {templatePagesT('TemplateDetails.category')}
              </span>

              <span className='text-sm font-medium text-gray-700 leading-[140%]'>
                {
                  page.showInfo.data?.type
                }
              </span>
            </div>

            {page.showInfo.data?.tags?.length > 0 && (
              <div className='flex flex-col gap-4'>
                <span className='text-base font-semibold text-black-base leading-[140%] -tracking-[0.08]'>
                  {templatePagesT('TemplateDetails.theme')}
                </span>

                <span className='text-sm font-medium text-gray-700 leading-[140%]'>
                  {
                    page.showInfo.data?.tags
                      .filter(tag => Object.keys(pageFilters.themes).includes(tag))
                      .map(tag => t2(tag))
                      .join(', ')
                  }
                </span>
              </div>
            )}
          </div>
        </div>

        <div
          className='relative w-full min-h-[664px] max-h-[664px] min-w-[754px] max-w-[754px] pt-5 px-5 pb-0 flex-col flex-1 rounded-2xl overflow-hidden transition-opacity duration-700 ease-in-out group-hover:opacity-0 z-10 pointer-events-none'
          style={{ background: `linear-gradient(to bottom, #${page.showInfo.data?.hex}, rgba(0, 0, 0, 1))` }}
        >
          <Image
            src={page.showInfo.data?.imageUrl || page.showInfo.data?.packImageUrl}
            quality={100}
            priority
            width={706}
            height={640}
            className="flex-1 w-full h-full rounded-t-lg bg-no-repeat shadow-box-shadow z-20 object-cover"
          />
        </div>
      </div>

      {/* page.showInfo.data?.tags?.length > 0 && (
        <>
          <hr className='w-full h-[1px] bg-gray-300' />

          <div className='flex flex-col items-center gap-10 rounded-2xl w-full py-6'>
            <h2 className='text-black-base font-manrope text-2xl font-semibold text-start w-full flex'>
              {templatePagesT('TemplateDetails.sameStyleTemplatesTitle')}
            </h2>

            <div className='flex gap-5 w-full flex-wrap'>
              {page.listTemplatesV2.data
                .filter(item => item.id !== page.showInfo.data?.id)
                .map(template => (
                  <TemplatePageCard
                    key={template.id}
                    category={template.category}
                    type={template.type}
                    title={template.name}
                    description={template.description}
                    images={[template.imageUrl, template.packImage]}
                    mainColor={template.hex}
                    onSelect={() => handleSelectTemplate(template.id)}
                    onPreview={() => handlePreview(template)}
                  />
                ))}
            </div>
          </div>
        </>
      ) */}

      <hr className='w-full h-[1px] bg-gray-300' />

      <div className='flex flex-col items-center gap-10 rounded-2xl w-full py-6'>
        <h2 className='text-black-base font-manrope text-2xl font-semibold text-start w-full flex'>
          {templatePagesT('TemplateDetails.sameCategoryTemplatesTitle')}
        </h2>

        <div className='flex gap-5 w-full flex-wrap'>
          {page.listTemplatesV2.data
            .filter(item => item.id !== page.showInfo.data?.id)
            .map(template => (
              <TemplatePageCard
                key={template.id}
                category={template.category}
                type={template.type}
                title={template.name}
                description={template.description}
                images={[template.imageUrl, template.packImage]}
                mainColor={template.hex}
                onSelect={() => handleSelectTemplate(template.id)}
                onPreview={() => handlePreview(template)}
              />
            ))}
        </div>
      </div>

      <ElevioModal
        category={pagesRecreateT('help')}
        categoryId={ElevioCategories.PAGE}
      />

      <Preview />

      <CreatePageDrawer />
    </div>
  )
}
