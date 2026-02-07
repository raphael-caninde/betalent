import { BadgeIcon, Button } from '@clickmax/ui'
import { CursorClick, Folders, GlobeSimple, HandPointing } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useGetMostAccessedSalesPagesQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { formatNumber } from '@/utils/format-number'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ContentTrigger,
} from './accordion'
import { PageContent } from './page-content'

export function PagesOverview() {
  const {
    t: translations,
    i18n: { language },
  } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: dataMostAccessedSalesPages } = useGetMostAccessedSalesPagesQuery({ projectSlug })
  const [activeTabPage, setActiveTabPage] = useState(dataMostAccessedSalesPages?.pages[0]?.id)

  const ActiveContent = useMemo(() => {
    const activePage = dataMostAccessedSalesPages?.pages?.find((item) => item.id === activeTabPage)

    if (activePage) {
      return <PageContent page={activePage} />
    }

    return null
  }, [activeTabPage, dataMostAccessedSalesPages?.pages?.length])

  return (
    <div className="flex h-full w-full flex-1 flex-col gap-6 rounded-2xl bg-[#F9F9FB] p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
            <Folders className="size-4 text-[#D4FF00]" />
          </div>

          <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-lg">
            {t.General.salesPages}
          </span>
        </div>

        <Button size="small" asChild className="hidden items-center gap-3 sm:flex">
          <Link to={`/${orgSlug}/creator/pages`}>
            <span className="mx-auto flex-1 text-center">{t.General.newSalesPage}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      </div>

      <div className="flex w-full flex-wrap items-stretch gap-4">
        <div className="flex w-full min-w-[158px] flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {formatNumber(language, dataMostAccessedSalesPages?.summary?.totalPages || 0)}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.totalPages}
            </span>
          </div>

          <BadgeIcon>
            <GlobeSimple />
          </BadgeIcon>
        </div>

        <div className="flex w-full min-w-[158px] flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {formatNumber(language, dataMostAccessedSalesPages?.summary?.totalVisits || 0)}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.totalVisits}
            </span>
          </div>

          <BadgeIcon>
            <HandPointing />
          </BadgeIcon>
        </div>

        <div className="flex w-full min-w-[158px] flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-[#1C2024] p-6 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#FCFCFD] text-base sm:text-xl">
              {formatNumber(language, dataMostAccessedSalesPages?.summary?.averageAccess || 0)}
            </span>
            <span className="font-inter font-normal text-[#DEE0E2] text-xs">
              {t.General.averageHits}
            </span>
          </div>

          <BadgeIcon colorScheme="dark">
            <CursorClick />
          </BadgeIcon>
        </div>
      </div>

      <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-base">
        {t.General.mostVisitedPages}
      </span>

      <div className="flex flex-col gap-3 rounded-2xl bg-blend-linear-burn p-3 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] outline outline-[#F0F0F3] outline-[1.50px] outline-offset-[-1.50px] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        {dataMostAccessedSalesPages?.pages.length ? (
          <>
            <div className="hidden grid-cols-1 gap-3 sm:grid sm:grid-cols-3">
              {dataMostAccessedSalesPages?.pages?.slice(0, 3).map((page, index) => (
                <button
                  type="button"
                  key={`tab-trigger-${page.id}`}
                  data-active={page.id === activeTabPage}
                  className='group flex w-full max-w-full items-center gap-2 rounded-lg p-4 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_2px_3px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-sm [background:_linear-gradient(180deg,_rgba(255,_255,_255,_0.32)_0%,_rgba(255,_255,_255,_0.00)_100%),_rgba(255,_255,_255,_0.24)] data-[active="true"]:[background:_linear-gradient(180deg,_#FAFAFA_0%,_#FFF_100%)]'
                  onClick={() => setActiveTabPage(page.id)}
                >
                  <div
                    className={cn(
                      'flex h-6 min-w-6 items-center justify-center rounded-full bg-gradient-to-t text-white group-data-[active="false"]:opacity-25',
                      {
                        'from-[#FFEA00] to-[#FED600]': index === 0,
                        'from-[#E6E6E6] to-[#C9C9C9]': index === 1,
                        'from-[#FAE5BD] to-[#E0B057]': index === 2,
                      },
                    )}
                  >
                    <IconsAtoms.Medal />
                  </div>
                  <div className="flex w-full max-w-full flex-1 flex-col items-start gap-1 overflow-x-hidden">
                    <span className="max-w-full overflow-x-hidden truncate font-inter font-medium text-[#1F2123] text-sm leading-tight group-data-[active='false']:text-[#989EA4]">
                      {page.name}
                    </span>
                    <span className="max-w-full overflow-x-hidden truncate font-inter font-normal text-[#989EA4] text-[10px] leading-tight">
                      {page.funnelName ?? '-'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="hidden lg:flex">{ActiveContent}</div>

            <Accordion
              className="flex flex-col gap-4 lg:hidden"
              type="single"
              defaultValue={activeTabPage}
              collapsible
            >
              {dataMostAccessedSalesPages?.pages?.slice(0, 3).map((page, index) => (
                <AccordionItem key={`accordion-page-${page.id}`} value={page.id}>
                  <AccordionTrigger>
                    <ContentTrigger page={page} index={index} />
                  </AccordionTrigger>
                  <AccordionContent>
                    <PageContent page={page} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </>
        ) : (
          <EmptyState title={t.General.pagesOverviewNotFound} showImage={false}>
            <Button
              size="small"
              variant="outlined"
              asChild
              className="mt-auto flex w-full max-w-full items-center gap-3 sm:max-w-max"
            >
              <Link to={`/${orgSlug}/creator/pages`}>
                <span className="mx-auto flex-1 text-center">{t.General.newSalesPage}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}
      </div>

      {Boolean(dataMostAccessedSalesPages?.pages?.length) && (
        <Button
          size="small"
          asChild
          className="mt-auto flex w-full max-w-full items-center gap-3 sm:hidden"
        >
          <Link to={`/${orgSlug}/creator/pages`}>
            <span className="mx-auto flex-1 text-center">{t.General.newSalesPage}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      )}
    </div>
  )
}
