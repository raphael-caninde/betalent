import type { GetAssetsForSelection2xxAssetsItem } from '@clickmax/affiliates-sdk'
import { Button, Icons } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useGetAssetsForSelectionQuery } from '@/services/affiliates/use-affiliates-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetSubtitle } from '@/shared/ui/sheet'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'
import { openMoveAssetAffiliateModal } from '@/store/modals/open-modals'
import { formatFileSize } from '@/utils/format-file-size'

export const SelectAssetsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('SelectMaterialsDrawer', {
    returnObjects: true,
  })

  const { projectId } = useRouterHook()
  const { data: assets } = useGetAssetsForSelectionQuery(projectId)

  const { selected } = useSnapshot(affiliationSettingsStore)

  const [allAssetsInProject, setAllAssetsInProject] = useState<
    GetAssetsForSelection2xxAssetsItem[]
  >([])

  useEffect(() => {
    if (assets?.assets && assets?.assets?.length > 0 && selected.assets.length > 0) {
      const allAssets = assets?.assets.filter((item) => selected.assets.includes(item.id))

      setAllAssetsInProject(allAssets)
    }
  }, [assets?.assets, selected.assets])

  const handleConfirmSelection = () => {
    affiliationSettingsActions.addManySelected(
      'assets',
      allAssetsInProject.map((asset) => asset.id),
    )
    close()
  }

  return (
    <Sheet open={visible} onOpenChange={close} modal={false}>
      <SheetContent side="right" className="flex h-full flex-col pr-12 sm:max-w-[490px]">
        <div className="flex w-full flex-col gap-10">
          <div className="flex w-full items-center justify-between">
            <SheetHeader className="gap-1">
              <SheetSubtitle>{t.title}</SheetSubtitle>
            </SheetHeader>
          </div>

          <button
            type="button"
            className={cn(
              'flex w-full cursor-pointer items-end justify-center rounded-2xl bg-[#F5F7F9]',
            )}
            onClick={() => void openMoveAssetAffiliateModal()}
          >
            <div className="w-full p-10">
              <p className="text-center font-semibold text-black-base text-sm">{t.uploadText1}</p>
              <p className="pt-5 text-center font-medium text-gray-500 text-sm">{t.uploadText2}</p>
            </div>
          </button>
          <div className="flex flex-col gap-10">
            <p className="font-bold text-black-base text-sm">{t.uploads}</p>

            <div className="flex w-full flex-col gap-10">
              {allAssetsInProject?.map((item) => (
                <div key={item?.id} className="flex items-center gap-3">
                  <div className="flex h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-gray-100">
                    <Icons.List width={24} height={24} className="stroke-black-charcoal" />
                  </div>
                  <div className="flex w-full items-start justify-between">
                    <p className="max-w-[200px] truncate">{item?.name}</p>
                    <div className="flex items-center gap-3">
                      <p className="min-w-fit font-medium text-black-base text-xs uppercase">
                        {formatFileSize(item?.size)}
                      </p>
                      |
                      <Icons.Delete
                        onClick={() =>
                          setAllAssetsInProject((prev) => prev?.filter((i) => i?.id !== item?.id))
                        }
                        className="cursor-pointer"
                        width={16}
                        height={16}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <SheetFooter
          className={cn(
            'absolute bottom-6 w-full max-w-[405px] items-center justify-center gap-2 bg-select-page-gradient pt-16 sm:flex-col',
          )}
        >
          <Button size="large" onClick={handleConfirmSelection}>
            {t.save}
          </Button>
          <Button size="large" variant="outlined" onClick={close}>
            {t.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
