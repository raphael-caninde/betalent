import { Button, Icons as IconsDS, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArchiveIcon } from '@/components/atoms/archive-card'
import Icons from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { useSheet } from '@/hook/use-sheet'
import type { Assets } from '@/services/editor/editor-contracts'
import { useEditAssetMutation } from '@/services/editor/use-editor-mutation'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { openMoveAssetModal } from '@/store/modals/open-modals'

export const EditAssetDrawer = NiceModal.create(({ item }: { item: Assets }) => {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets.DetailsDrawer', {
    returnObjects: true,
  })
  const t2 = translations('ProjectSetting.Assets', {
    returnObjects: true,
  })

  const { visible, close } = useSheet()

  const [name, setName] = useState<string>()
  const [alt, setAlt] = useState<string>()

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { mutateAsync: editAsset, isPending } = useEditAssetMutation()

  useEffect(() => {
    if (item.alt && item.name) {
      setName(item.name)
      setAlt(item.alt)
    }
  }, [item.alt, item.name])

  const onSubmit = async () => {
    if (name || alt) {
      await editAsset(
        {
          id: item.id,
          payload: {
            name,
            alt,
          },
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
          },
        },
      )
    }
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col pr-12 sm:max-w-[470px]">
        <SheetHeader>
          <SheetTitle>
            <div className="flex items-center gap-2 pb-10">
              <p className="font-semibold text-[22px] text-black-base leading-[120%]">{t.title}</p>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-y-2">
            <div className="mb-4 flex h-[194px] w-[426px] items-center justify-center rounded-2xl bg-gray-100">
              {item?.type === 'image' ? (
                <img
                  src={item?.path}
                  alt="preview"
                  width={426}
                  height={194}
                  className="h-[194px] w-[426px] rounded-2xl object-cover"
                />
              ) : (
                <ArchiveIcon type={item?.type} variant="large" />
              )}
            </div>

            <div className="flex h-[34px] w-full items-center gap-1">
              <p className="flex w-full max-w-[120px] text-gray-600 text-xs">{t.link}</p>
              <button
                type="button"
                className="flex h-[34px] w-full max-w-[276px] items-center justify-between gap-6 rounded-full bg-[#F0F2F8] px-4"
              >
                <p className="max-w-[200px] truncate font-medium text-primary-800 text-sm">
                  {item?.path}
                </p>
                <Tooltip message={t.copy} side="bottom" open={openTooltip[0]}>
                  <IconsDS.Copy
                    className="cursor-pointer stroke-primary-800"
                    onClick={() => handleTooltipCopy(item?.path)}
                  />
                </Tooltip>
              </button>
            </div>
            <div className="h-px w-full bg-gray-100" />

            <div className="flex h-[34px] w-full items-center gap-1">
              <p className="flex w-full max-w-[120px] text-gray-600 text-xs">{t.type}</p>
              <div className="flex w-full truncate font-semibold text-black-base text-sm">
                {t2[item?.type as keyof typeof t2] as string}
              </div>
            </div>
            <div className="h-px w-full bg-gray-100" />

            <div className="flex h-[34px] w-full items-center gap-1">
              <p className="flex w-full max-w-[120px] text-gray-600 text-xs">{t.size}</p>
              <div className="flex w-full font-semibold text-black-base text-sm">{item?.size}</div>
            </div>
            <div className="h-px w-full bg-gray-100" />

            <div className="flex h-[34px] w-full items-center gap-1">
              <p className="flex w-full max-w-[120px] text-gray-600 text-xs">{t.createdAt}</p>
              <div className="flex w-full font-semibold text-black-base text-sm">
                {item?.addedAt}
              </div>
            </div>
            <div className="h-px w-full bg-gray-100" />

            <div className="flex h-[34px] w-full items-center gap-1">
              <p className="flex w-full max-w-[120px] text-gray-600 text-xs">{t.location}</p>
              <button
                type="button"
                className="flex h-[34px] items-center gap-x-4 rounded-full bg-gray-100 px-4"
                onClick={() => void openMoveAssetModal({ item })}
              >
                <span className="flex text-[12px] text-black-base">{item?.folderName ?? '-'}</span>
                <Icons.FolderArrow width={18} height={18} className="h-[18px] w-[18px]" />
              </button>
            </div>
            <div className="h-px w-full bg-gray-100" />
          </div>

          <div className="flex w-full flex-col gap-y-6">
            <div className="flex w-full flex-col gap-y-4">
              <Label htmlFor="name" className="font-medium text-black-base text-sm">
                {t.name}
              </Label>

              <Input.Field
                id="name"
                value={name}
                placeholder={t.name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="flex w-full flex-col gap-y-4">
              <Label htmlFor="alt" className="font-medium text-black-base text-sm">
                {t.altText}
              </Label>
              <Input.Field
                id="alt"
                value={alt}
                placeholder={t.altTextPlaceholder}
                onChange={(e) => setAlt(e.target.value)}
              />
              <p className="text-[12px] text-gray-600">{t.altTextDescription}</p>
            </div>
          </div>
        </div>

        <div className="mt-auto flex flex-col items-center gap-4 pt-9">
          <Button
            size="large"
            className="w-full min-w-[286px]"
            disabled={isPending}
            onClick={() => void onSubmit()}
          >
            {t.save}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
