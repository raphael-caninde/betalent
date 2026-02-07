import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useListAllFoldersQuery } from '@/services/editor/use-editor-query'
import { cn } from '@/shared/lib/classnames'
import { openSelectAssetsDrawer } from '@/store/drawers/open-drawers'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'
import AssetsList from './AssetsList'

export const MoveAssetAffiliateModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('SelectMaterialsDrawer.AssetModal', {
    returnObjects: true,
  })

  const { selected } = useSnapshot(affiliationSettingsStore)

  const [selectedAssets, setSelectedAssets] = useState<string[]>([...selected.assets])

  const { projectId } = useRouterHook()

  const [folderId, setFolderId] = useState<string>('')

  const { data: listAllFolders } = useListAllFoldersQuery({ projectId })

  const handleClose = () => {
    close()
    setSelectedAssets([])
    setFolderId('')
    openSelectAssetsDrawer()
  }

  const handleSaveAssets = async () => {
    affiliationSettingsActions.addManySelected('assets', [...selectedAssets])
    handleClose()
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex w-full min-w-[1007px] flex-wrap rounded-b-2xl p-0">
          <div className="relative flex w-full items-center justify-between p-6">
            <button
              type="button"
              onClick={handleClose}
              className="-top-10 absolute right-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#F9FAFB]"
            >
              X
            </button>
            <Modal.Title>{t.title}</Modal.Title>

            <Modal.Action>
              <Button
                type="button"
                size="large"
                colorScheme="primary"
                disabled={selectedAssets?.length === 0}
                onClick={handleSaveAssets}
              >
                {t.add} {!!selectedAssets?.length && selectedAssets?.length} {t.files}
              </Button>
            </Modal.Action>
          </div>
          <div className="flex min-h-[540px] w-full rounded-b-2xl bg-gray-100">
            <div className="flex h-full w-full max-w-[250px] flex-col gap-4 rounded-bl-2xl p-4">
              {listAllFolders &&
                listAllFolders.length > 0 &&
                listAllFolders.map((folder) => (
                  <button
                    type="button"
                    key={folder.id}
                    onClick={() => {
                      if (folder.isGlobal) {
                        setFolderId('')
                      } else {
                        setFolderId(folder.id)
                      }
                    }}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <Icons.Folder
                      width={20}
                      height={20}
                      className="flex min-h-[20px] min-w-[20px] stroke-gray-900"
                    />
                    <p
                      className={cn(
                        'truncate font-extrabold text-gray-900 text-xs hover:text-black-charcoal',
                        (folder.id === folderId || (folder.isGlobal && !folderId)) &&
                          'text-black-charcoal',
                      )}
                    >
                      {folder.isGlobal ? t.title : folder.name}
                    </p>
                  </button>
                ))}
            </div>
            <div className="mt-0.5 w-full rounded-br-2xl bg-white px-6 pt-6">
              <AssetsList
                projectId={projectId}
                folderId={folderId}
                selectedAssetsIds={[...selectedAssets]}
                setSelectedAssetsIds={setSelectedAssets}
              />
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
