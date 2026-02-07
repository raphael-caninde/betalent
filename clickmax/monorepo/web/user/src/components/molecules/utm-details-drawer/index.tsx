import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { openHelpUtmModal } from '@/store/modals/open-modals'

export interface UTMDetailsDrawerProps {
  newUtmMetrics: {
    totalLeadsSubmission: number | undefined
    utms: {
      type: string
      color: string
      count: number
      rate: number
      value: string
    }[]
  }
}

export const UTMDetailsDrawer = NiceModal.create(({ newUtmMetrics }: UTMDetailsDrawerProps) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics.UtmDrawer', {
    returnObjects: true,
  })

  const utmDetails = newUtmMetrics?.utms?.map((item) => ({
    label: item.value,
    value: Math.round(item.rate * 100),
    color: item.color,
  }))

  const handleClose = () => {
    close()
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent className="flex h-full flex-col">
        <SheetHeader className="flex flex-col gap-2">
          <SheetTitle>{t.title}</SheetTitle>
          <SheetDescription className="text-sm">{t.subtitle}</SheetDescription>
        </SheetHeader>
        <div className="mt-10 flex flex-col gap-4">
          {utmDetails?.map((item) => (
            <div key={item.value} className="flex items-center gap-4">
              <p className="min-w-[94px] text-[#7A8696] text-xs">{item.label}</p>
              <div className="flex w-full items-center gap-1">
                <div
                  className="h-[8px] w-full max-w-[258px] rounded-full"
                  style={{
                    width: `${Math.max(item.value, 6)}%`,
                    backgroundColor: item.color,
                  }}
                />
                <p className="text-black-base text-xs">{item.value}%</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto flex flex-col items-center justify-center gap-8">
          <Button variant="solid" className="max-w-[286px]" onClick={handleClose}>
            {t.back}
          </Button>

          <button
            type="button"
            onClick={() => openHelpUtmModal()}
            className="flex h-[41px] max-w-[242px] items-center gap-2 rounded-full border border-[#B7C2D2] px-5 font-semibold text-[13px] text-black-base"
          >
            <Icons.HelpCircle className="stroke-primary-900" />
            {t.help}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
