import { Dropdown } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { Transition } from '@headlessui/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import { AnalyticsData } from '@/entities/analytics/ui/analyitics-data'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useGetSellerQuery } from '@/entities/payment/model/use-get-seller-query'
import { UpdateFunnelModal } from '@/features/funnel/update/ui/update-funnel-modal'
import { handleCopyPageLink } from '@/shared/lib/page-handler'
import { getPlatformParams } from '@/shared/lib/query-params'
import {
  Alert,
  ArrowLeft,
  BrazilFlag,
  Close,
  CopyPasteV2,
  EditPen,
  EnglishFlag,
  Loader,
  Settings,
  SpanishFlag,
} from '@/shared/ui/icons'
import { SelectV2 } from '@/shared/ui/select-v2'
import { Switch } from '@/shared/ui/switch'

function Language() {
  const { i18n } = useTranslation()
  const { t: translations } = useTranslation()
  const t = translations('language', { returnObjects: true })

  const lang = i18n.language

  const getFlags = (language: string) => {
    switch (language) {
      case 'pt':
        return <BrazilFlag />
      case 'en':
        return <EnglishFlag />
      case 'es':
        return <SpanishFlag />
      default:
        return <BrazilFlag />
    }
  }

  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button
          type="button"
          className="backdrop-filter-16 hidden h-[40px] w-[40px] items-center justify-center rounded-full border border-1 border-[#FFF] bg-[#f4f7f8] md:flex"
        >
          {getFlags(lang)}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={8}
          align={'center'}
          className="z-30 flex min-w-[133px] flex-col gap-2 rounded-[14px] bg-[#FCFCFD] px-2 py-3 shadow-medium"
        >
          <Dropdown.Item
            className="flex cursor-pointer items-center gap-2 px-3 py-2"
            onClick={() => i18n.changeLanguage('pt')}
          >
            {getFlags('pt')}{' '}
            <p className="font-inter font-medium text-[#484D4B] text-xs leading-4">{t.pt}</p>
          </Dropdown.Item>
          <Dropdown.Item
            className="flex cursor-pointer items-center gap-2 px-3 py-2"
            onClick={() => i18n.changeLanguage('en')}
          >
            {getFlags('en')}
            <p className="font-inter font-medium text-[#484D4B] text-xs leading-4">{t.en}</p>
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}

export function Header() {
  const [openSellerAlert, setOpenSellerAlert] = useState<boolean>(false)

  const { t } = useTranslation()
  const commonTranslations = t('common', { returnObjects: true })
  const analyticsTranslations = t('analytics', { returnObjects: true })
  const sellerAlertTranslations = t('sellerAlert', { returnObjects: true })

  const { data: funnel } = useFunnelQuery()
  const { data: seller, isSuccess } = useGetSellerQuery()
  const {
    snapshot: { analyticsMode, analyticsPeriod },
    actions: { toggleAnalyticsMode, setAnalyticsPeriod },
  } = useBuilder()

  const funnelDomainName = `https://${funnel?.domainName}/${funnel?.path}`

  const { data: analytics, isLoading } = useGetFunnelAnalyticsQuery(
    {
      domain: funnel!.domainName,
      funnelId: funnel!.id,
      path: funnel!.path,
      period: analyticsPeriod,
      projectId: funnel!.projectId,
    },
    analyticsMode,
  )

  const selectItems = [
    { id: '7d', value: analyticsTranslations.period.last7Days },
    { id: '15d', value: analyticsTranslations.period.last15Days },
    { id: '30d', value: analyticsTranslations.period.last30Days },
  ]

  const hasSeller = seller && isSuccess

  const { newPlatform } = getPlatformParams()

  const platformBaseUrlSeller = newPlatform
    ? `${import.meta.env.VITE_USER_BASE_URL}/-/settings/seller`
    : `${import.meta.env.VITE_PLATFORM_BASE_URL}/seller`

  useEffect(() => {
    setOpenSellerAlert(!hasSeller)
  }, [hasSeller])

  /*   useEffect(() => {
    if (analyticsMode) {
      void NiceModal.show(AnalyticsDrawer)
    } else {
      void NiceModal.remove(AnalyticsDrawer)
    }
  }, [analyticsMode]) */

  return (
    <header className="fixed top-0 left-0 z-20 w-full">
      <div className="w-full gap-10 bg-header-gradient px-6 py-[1px]">
        <div className="flex w-full flex-col justify-between gap-4 md:flex-row md:gap-0">
          <div className="flex h-[38px] w-full items-center gap-4">
            <button
              type="button"
              className="flex items-center gap-2 font-inter font-normal text-neutral-base text-sm"
              onClick={() => window.top?.postMessage('cm-funnel-builder/leave', '*')}
            >
              <ArrowLeft className="stroke-neutral-base" width={16} height={16} />
              {commonTranslations.goBack}
            </button>

            <div className="h-[inherit] w-[1px] bg-neutral-alpha" />

            <div className="flex items-center gap-2">
              <p className="font-inter font-semibold text-[#1F2123] text-xs leading-[18px]">
                {funnel?.name}
              </p>

              <EditPen
                width={16}
                height={16}
                className="cursor-pointer stroke-neutral-base"
                onClick={() => void NiceModal.show('UpdateFunnelModal')}
              />
            </div>
          </div>

          <div className="w-full overflow-x-auto md:overflow-visible">
            <div className="flex w-max min-w-full items-center gap-4 px-2 md:justify-end">
              <div className="h-full w-[1px] bg-neutral-alpha" />

              <div className="flex min-w-[300px] flex-shrink-0 items-center gap-2">
                <h4 className="w-[158px] font-inter font-normal text-[10px] text-neutral-base leading-[15px]">
                  {commonTranslations.startSelling}
                </h4>

                <div className="flex max-w-[155px] items-center gap-2 truncate rounded border px-2 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      handleCopyPageLink(
                        funnelDomainName,
                        t('common.copyLink.success'),
                        t('common.copyLink.error'),
                      )
                    }}
                  >
                    <CopyPasteV2 className="text-neutral-base" />
                  </button>
                  <a
                    href={funnelDomainName}
                    target="_blank"
                    rel="noreferrer"
                    className="max-w-[100px] truncate font-inter font-normal text-2xs text-[#00AEFF] leading-[15px]"
                  >
                    {funnelDomainName}
                  </a>
                </div>
              </div>

              <div className="h-full w-[1px] bg-neutral-alpha" />

              <div className="flex flex-shrink-0 items-center gap-2">
                <span className="font-inter font-normal text-[#565C61] text-xs leading-[18px]">
                  {analyticsTranslations.headerSwitchText}
                </span>
                <Switch
                  checked={analyticsMode}
                  onChange={toggleAnalyticsMode}
                  className="cursor-pointer"
                />
                {analyticsMode && isLoading && <Loader className="animate-spin" />}
              </div>

              <div className="h-full w-[1px] bg-neutral-alpha" />

              <div className="flex-shrink-0">
                <Language />
              </div>

              <button
                type="button"
                onClick={() => void NiceModal.show('UpdateFunnelModal')}
                className="flex-shrink-0 rounded-full bg-neutral-alpha p-[6px] hover:opacity-80"
              >
                <Settings width={16} height={16} className="stroke-neutral-base" />
              </button>
            </div>
          </div>

          <UpdateFunnelModal id="UpdateFunnelModal" />
        </div>
        <Transition
          show={analyticsMode}
          className="absolute top-[64px] right-[24px] z-50 w-[264px] transition-all duration-500"
          enterFrom="transform opacity-0 max-h-0"
          enterTo="transform opacity-100 max-h-96"
          leaveFrom="transform opacity-100 max-h-96"
          leaveTo="transform opacity-0 max-h-0"
          as="div"
        >
          <div className="mt-9 flex w-full flex-col items-center gap-4 rounded-2xl bg-[#FFF] bg-soft-gradient p-6 backdrop-blur-[10px] md:mt-0">
            <div className="w-full">
              <h4 className="font-bold font-plus-jakarta-sans text-lg text-neutral-ultra-dark leading-[120%]">
                Analytics
              </h4>
              <p className="font-inter font-normal text-neutral-base text-sm leading-[150%]">
                {funnel?.name}
              </p>
            </div>

            <div className="w-full">
              <SelectV2
                selectedId={analyticsPeriod}
                items={selectItems}
                placeholder={commonTranslations.selectPlaceholder}
                onChange={(selectedItem) => setAnalyticsPeriod(`${selectedItem?.id}`)}
                buttonClassName="rounded-full shadow-switch border-[#ffffffb8]"
              />
            </div>
            <AnalyticsData
              title={analyticsTranslations.salesAmount}
              value={`${analytics?.sales || 0}`}
              percentage={analytics?.salesPercent || 0}
              isLoading={isLoading}
              className="border-gray-200 border-t"
            />
            <AnalyticsData
              title={analyticsTranslations.billing}
              value={`${analytics?.revenue || 0}`}
              percentage={analytics?.revenuePercent || 0}
              isLoading={isLoading}
              className="border-gray-200 border-t"
            />
            <AnalyticsData
              title={analyticsTranslations.averageTicket}
              value={`${analytics?.averageTicket || 0}`}
              percentage={analytics?.averageTicketPercent || 0}
              isLoading={isLoading}
              className="border-gray-200 border-t"
            />
            <AnalyticsData
              title={analyticsTranslations.leads}
              value={`${analytics?.leads || 0}`}
              percentage={analytics?.leadsPercent || 0}
              isLoading={isLoading}
              className="border-gray-200 border-t"
            />
            <AnalyticsData
              title={analyticsTranslations.uniqueVisitors}
              value={`${analytics?.uniqueViews || 0}`}
              percentage={analytics?.uniqueViewsPercent || 0}
              isLoading={isLoading}
              className="border-gray-200 border-t"
            />
          </div>
        </Transition>
      </div>

      {openSellerAlert && (
        <div className="mx-2">
          <div className="alert-banner mx-auto mt-6 flex w-full max-w-[1088px] items-center justify-between gap-4 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Alert className="min-w-[24px] text-[#FEA400]" width={24} height={24} />
              <p className="font-inter font-normal text-[#3A3D41] text-sm">
                <strong className="font-semibold text-[#3A3D41]">
                  {sellerAlertTranslations.span}
                </strong>
                {sellerAlertTranslations.desc}
              </p>
            </div>

            <a
              className="flex w-[152px] min-w-[152px] max-w-[152px] items-center justify-center rounded-full border border-[rgba(255,255,255,0.72)] bg-[#FAFAFA] px-4 py-2 font-inter font-medium text-[#1F2123] text-sm shadow-[0px_1px_1px_0px_rgba(0,0,0,0.04),0px_0px_0px_1px_rgba(0,0,0,0.02)]"
              href={platformBaseUrlSeller}
              target="_blank"
              rel="noreferrer"
            >
              {sellerAlertTranslations.link}
            </a>

            <button type="button" onClick={() => setOpenSellerAlert(false)} aria-label="Fechar">
              <Close width={16} height={16} className="text-[#989EA4]" />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
