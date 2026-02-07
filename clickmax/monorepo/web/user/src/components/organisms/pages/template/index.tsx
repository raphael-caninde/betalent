import { Button, Skeleton } from '@clickmax/ui'
import { pageFilters } from '@clickmax/ui-config'
import { ArrowRight } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import ElevioModal from '@/components/molecules/elevio-modal'
import useRouterHook from '@/hook/use-router'
import { useTemplateAuth } from '@/hook/use-template-auth'
import type { ListPageRequest, TemplatePageType } from '@/services/pages/pages-contract'
import {
  useListOnlyTemplatesQuery,
  useListTemplatesV2Query,
  usePageListQuery,
  useShowPageInfoQuery,
} from '@/services/pages/use-pages-query'
import { useGetListInternalProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'
import { TemplateItem } from '../template-item'

export default function Template() {
  const { t: translations } = useTranslation()
  const t = translations('DetailsTemplates', { returnObjects: true })
  const templatePagesT = translations('TemplatePages', { returnObjects: true })
  const pagesRecreateT = translations('Pages.Recreate', {
    returnObjects: true,
  })

  const { templateId, projectSlug } = useRouterHook()
  const { data } = useUserQuery()
  const [selectedTemplateInfo, setSelectedTemplateInfo] = useState<TemplatePageType>()
  const { data: showPageInfo } = useShowPageInfoQuery({
    pageId: selectedTemplateInfo?.id || '',
  })
  const { data: listTemplates, isPending: isPendingListTemplates } = useListOnlyTemplatesQuery()
  const { data: listInternalProducts } = useGetListInternalProductsQuery()
  const { data: listTemplatesV2, isPending: isPendingListTemplatesV2 } = useListTemplatesV2Query({
    page: 1,
    perPage: 10,
    order: 'asc',
    column: 'name',
    isMainPackPage: false,
    isTemplate: true,
    type: [selectedTemplateInfo?.type as string],
    category: [''],
    tags: [],
    packName: '',
  })
  const { data: listAll } = usePageListQuery({
    projectSlug,
  } as unknown as ListPageRequest)

  const {
    isBasic,
    isPremium,
    isLimitReached,
    canUseTemplate,
    handleUseTemplate,
    handleUpgradePlan,
  } = useTemplateAuth({
    template: showPageInfo,
    access: data?.access,
    pages: listAll?.data,
    internalProducts: listInternalProducts,
  })

  useEffect(() => {
    if (listTemplates && listTemplates?.data?.length > 0) {
      const selectedTemplate = listTemplates?.data.find((page) => page.id === templateId)
      setSelectedTemplateInfo(selectedTemplate)
    }
  }, [listTemplates, templateId])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [templateId])

  if (isPendingListTemplates || isPendingListTemplatesV2) {
    return <Skeleton className="flex h-screen w-full items-center justify-center rounded-3xl" />
  }

  return (
    <div className="flex w-full flex-col items-center gap-14">
      <div className="flex w-full flex-col-reverse items-start justify-between gap-6 rounded-2xl bg-transparent p-0 sm:p-4 md:p-8 xl:flex-row 2xl:items-start sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="flex w-full max-w-[435px] flex-col items-start gap-10">
          <div className="flex w-full flex-col gap-8">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 flex-col items-center justify-center rounded-[26px] bg-zinc-800">
                <IconsAtoms.ClickMaxV2Sm className="size-5 [&_>_path]:fill-[#D9FF1F] first:[&_>_path]:fill-white" />
              </div>

              <span className="-tracking-[0.07px] font-medium text-black-base text-sm leading-tight">
                {templatePagesT.TemplateDetails.templateOwner.replace('{name}', 'Clickmax')}
              </span>
            </div>

            <p className="font-manrope font-medium text-[#363940] text-sm leading-snug empty:hidden">
              {showPageInfo?.description}
            </p>
          </div>

          {isBasic && (
            <Button
              size="small"
              onClick={() => {
                if (isLimitReached) {
                  void openExceededModal({ type: 'pages' })
                  return
                }
                canUseTemplate ? handleUseTemplate() : handleUpgradePlan()
              }}
              className="flex items-center gap-3"
            >
              {canUseTemplate
                ? templatePagesT.TemplateDetails.useButton
                : isPremium
                  ? templatePagesT.TemplateDetails.upgradeButton
                  : templatePagesT.TemplateDetails.purchaseButton}

              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                  <ArrowRight className="h-3 w-3 text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </Button>
          )}

          <div className="h-px w-full bg-[#D7DDE6]" />

          <div className="flex flex-col gap-2">
            <span className="font-semibold text-base text-black-base leading-tight">
              {templatePagesT.TemplateDetails.category}
            </span>

            <span className="font-medium text-[#344054] text-sm leading-tight">
              {showPageInfo?.type}
            </span>
          </div>

          {showPageInfo?.tags && showPageInfo.tags.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-base text-black-base leading-tight">
                {templatePagesT.TemplateDetails.theme}
              </span>

              <span className="font-medium text-[#344054] text-sm leading-tight">
                {showPageInfo?.tags
                  .filter((tag) => Object.keys(pageFilters.themes).includes(tag))
                  .map((tag) => t[tag as keyof typeof t])
                  .join(',')}
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full max-w-[1026px] flex-1 justify-end">
          <img
            src={showPageInfo?.imageUrl || showPageInfo?.packImageUrl}
            width={1026}
            height={595}
            alt="Template Page"
            className="aspect-[1.7244] h-auto w-full rounded-3xl object-cover object-top"
          />
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <span className="font-bold font-plus-jakarta-sans text-[#565C61] text-base leading-tight md:text-xl">
          {templatePagesT.TemplateDetails.sameCategoryTemplatesTitle}
        </span>

        <div className="grid w-full 3xl:grid-cols-6 grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {listTemplatesV2?.data
            .filter((item) => item.id !== showPageInfo?.id)
            .map((template) => (
              <TemplateItem
                key={template?.id}
                item={template}
                access={data?.access}
                pages={listAll?.data}
                internalProducts={listInternalProducts}
              />
            ))}
        </div>
      </div>

      <ElevioModal category={pagesRecreateT.help} />
    </div>
  )
}
