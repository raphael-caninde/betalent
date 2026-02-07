import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { openCreateLeadDrawer } from '@/store/drawers/open-drawers'
import { openExceededModal, openImportLeadsModal } from '@/store/modals/open-modals'

export const EmptyLeadsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Leads.EmptyDrawer', {
    returnObjects: true,
  })

  const [selectDrawerAction, setSelectDrawerAction] = useState<string | null>(null)

  const handleClose = () => {
    close()
    setSelectDrawerAction(null)
  }

  const { data: user } = useUserQuery()

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent side="right" className="sm:max-w-[490px]">
        <div className="flex h-full flex-col justify-between">
          <div className="flex flex-col justify-between">
            <SheetHeader className="pb-[65px]">
              <SheetTitle>{t.title}</SheetTitle>
            </SheetHeader>
            <div className="mb-10 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectDrawerAction('addContact')
                  void openCreateLeadDrawer()
                }}
                className={cn(
                  'flex h-[101px] max-h-[101px] w-full min-w-[174px] max-w-[50%] flex-col items-start justify-center gap-10 rounded-lg border border-gray-300 px-3',
                  selectDrawerAction === 'addContact' && 'border-[2px] border-primary-700',
                )}
              >
                <Icons.Tags2 width={24} height={24} />
                <p className="-tracking-[0.06px] text-black-base text-xs leading-[120%]">
                  {t.addContact}
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (user?.access?.features?.plan_type === 'freemium') {
                    void openExceededModal()
                    return
                  }
                  setSelectDrawerAction('importContacts')
                  void openImportLeadsModal()
                }}
                className={cn(
                  'flex h-[101px] max-h-[101px] w-full min-w-[174px] max-w-[50%] flex-col items-start justify-center gap-10 rounded-lg border border-gray-300 px-3',
                  selectDrawerAction === 'importContacts' && 'border-[2px] border-primary-700',
                )}
              >
                <Icons.Plus2 />
                <p className="-tracking-[0.06px] text-black-base text-xs leading-[120%]">
                  {t.importContacts}
                </p>
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
})
