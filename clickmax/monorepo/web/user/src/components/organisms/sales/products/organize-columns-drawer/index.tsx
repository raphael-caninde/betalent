import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { salesDrawerFiltersActions } from '@/store/ducks/sales-drawer-filters'
import { salesFiltersStore } from '@/store/ducks/sales-filters'

export const OrganizeSalesColumnsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.OrganizeColumns', {
    returnObjects: true,
  })

  const {
    filters: { columns },
  } = useSnapshot(salesFiltersStore)

  const [visibilityChanges, setVisibilityChanges] = useState<Record<string, boolean>>({})

  const handleCheckedChange = (id: string, isChecked: boolean) => {
    setVisibilityChanges((prev) => ({
      ...prev,
      [id]: isChecked,
    }))
  }

  const handleApplyChanges = async () => {
    if (visibilityChanges) {
      for (const [id, visibility] of Object.entries(visibilityChanges)) {
        salesDrawerFiltersActions.toggleColumnVisibility(id, visibility)
      }
      close()
    }
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col sm:max-w-[490px]">
        <SheetHeader className="pb-6">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-[#1C2024] p-2">
              <Icons.GridColumn width={16} height={16} stroke="#FCFCFD" />
            </div>
            <SheetTitle className="font-bold">{t.title}</SheetTitle>
          </div>
          <div className="h-[1px] w-full bg-[#edefef]" />
        </SheetHeader>
        <div>
          <h3 className="mt-6 mb-2 font-semibold">{t.show}</h3>
          <div className="flex flex-col gap-4">
            {columns
              ?.filter((column) => !column.ignore)
              .map((option) => {
                const isEnabled =
                  visibilityChanges?.[option.id] !== undefined
                    ? visibilityChanges[option.id]
                    : option.visible

                return (
                  <div key={option.id} className="flex items-center justify-start gap-2 p-2">
                    <Switch
                      enabled={isEnabled}
                      onChange={(isChecked: boolean) => handleCheckedChange(option.id, isChecked)}
                      hasIcon
                    />
                    <span className="font-medium text-black-base text-sm">{option.label}</span>
                  </div>
                )
              })}
          </div>
        </div>
        <div className="mt-auto flex justify-center gap-4 pb-16">
          <Button variant="ghost" className="max-w-[286px]" onClick={close}>
            {t.cancel}
          </Button>
          <Button variant="solid" className="max-w-[286px]" onClick={handleApplyChanges}>
            {t.apply}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
