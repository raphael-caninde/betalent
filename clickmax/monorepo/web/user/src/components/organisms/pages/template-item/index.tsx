import type { GetInternalProducts2xxItem } from '@clickmax/products-sdk'
import type { AccessSchema } from '@clickmax/temis-sdk'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { useTemplateAuth } from '@/hook/use-template-auth'
import type { TemplatePageType } from '@/services/pages/pages-contract'
import type { Page } from '@/services/projects/projects-contract'
import { Eye } from '@/shared/ui/icons'
import { openExceededModal } from '@/store/modals/open-modals'

type TemplateItemProps = {
  item: TemplatePageType
  access?: AccessSchema
  pages?: Page[]
  internalProducts?: GetInternalProducts2xxItem[]
}

export function TemplateItem({ item, access, pages, internalProducts }: TemplateItemProps) {
  const { t: translations } = useTranslation()
  const t = translations('TemplatePages', { returnObjects: true })
  const pageTypesT = translations('PageTypes', { returnObjects: true })

  const { isLimitReached, canUseTemplate, handleUseTemplate, handleUpgradePlan } = useTemplateAuth({
    template: item,
    access,
    pages,
    internalProducts,
  })

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl shadow-[0px_1px_4px_0px_rgba(0,0,0,0.16),_0px_0px_0px_4px_rgba(0,0,0,0.04)]">
      <div className="relative h-full w-full overflow-hidden">
        <img
          src={item.imageUrl}
          alt={`Template ${item.category} - ${item.name}`}
          className="aspect-[1.2307] h-auto w-full object-cover object-top transition-opacity duration-300 group-hover:opacity-50"
        />

        <div className="absolute inset-0 flex items-center justify-center gap-3 bg-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button
            onClick={() => {
              if (isLimitReached) {
                void openExceededModal({ type: 'pages' })
                return
              }
              canUseTemplate ? handleUseTemplate() : handleUpgradePlan()
            }}
            type="button"
            className="rounded-lg bg-white p-2 font-medium text-sm shadow-box-shadow"
          >
            {t.select}
          </button>

          <button
            onClick={() =>
              window.open(`https://${item.url}?preview=true`, '_blank', 'noopener,noreferrer')
            }
            type="button"
            className="flex cursor-pointer items-center justify-center rounded-full bg-white p-2 shadow-box-shadow"
          >
            <Eye className="stroke-black-base" />
          </button>
        </div>
      </div>

      <div className="flex h-full w-full flex-col gap-2 bg-[#fff] px-6 py-[18px]">
        <div className="flex w-fit items-center gap-1 rounded-full bg-[#F4F5F5] px-2 py-1">
          <IconsAtoms.BrowserV2 className="h-3.5 w-3.5 min-w-3.5 text-[#697077]" />
          <span className="font-inter font-semibold text-[#697077] text-[8px] uppercase leading-none">
            {t.Body.pageType.replace('{type}', pageTypesT[item.type as keyof typeof pageTypesT])}
          </span>
        </div>
        <span className="font-inter font-semibold text-[#1F2123] text-base leading-tight md:text-lg">
          {item.name}
        </span>
      </div>
    </div>
  )
}
