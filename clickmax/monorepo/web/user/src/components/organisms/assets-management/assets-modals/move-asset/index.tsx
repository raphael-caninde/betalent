import { Button, Label, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Assets } from '@/services/editor/editor-contracts'
import { useEditAssetMutation } from '@/services/editor/use-editor-mutation'
import { useListAllFoldersQuery } from '@/services/editor/use-editor-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

export const MoveAssetModal = NiceModal.create(({ item: info }: { item: Assets }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets.Modals.MoveAsset', {
    returnObjects: true,
  })

  const { projectId } = useRouterHook()

  const [folderId, setFolderId] = useState<string>()

  const { mutateAsync: edit, isPending } = useEditAssetMutation()

  const { data: listAllFolders } = useListAllFoldersQuery({ projectId })

  const editAsset = async () => {
    await edit(
      {
        id: info.id,
        payload: {
          folderId: folderId as string,
          name: info.name,
          alt: info.alt,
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

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.FolderArrow width={40} height={40} className="h-10 w-10" />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-medium">{t.subtitle}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name" className="font-medium">
                {t.name}
              </Label>
            </Modal.Description>
            <Select.Root
              items={
                listAllFolders
                  ?.filter((folder) => !folder?.isGlobal)
                  .map((folder) => ({
                    ...folder,
                    value: folder.name,
                  })) || []
              }
              onSelectedItemChange={({ selectedItem }) => {
                if (selectedItem) {
                  setFolderId(selectedItem.id as string)
                }
              }}
            >
              <div className="menu-scroll relative w-full">
                <Select.Button
                  placeholder={t.inputPlaceholder}
                  className={cn(
                    'mt-4 mb-[6px] flex h-[56px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6',
                  )}
                >
                  {({ isOpen, selectedItem }) => (
                    <>
                      <p className="truncate font-medium text-sm">
                        {selectedItem ? selectedItem?.value : t.inputPlaceholder}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-[#565C61]',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform',
                          )}
                        />
                      }
                    </>
                  )}
                </Select.Button>
                <Select.List className="max-h-[250px] rounded-lg border bg-white p-0">
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({
                          item: { id: item.id, value: item.value },
                          index,
                        })}
                      >
                        <div className="w-full text-start">
                          <p className="truncate text-base text-heading">{item.value}</p>
                        </div>
                      </li>
                    ))
                  }
                </Select.List>
              </div>
            </Select.Root>
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                colorScheme="primary"
                disabled={isPending || !folderId}
                onClick={() => void editAsset()}
              >
                {t.move}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
