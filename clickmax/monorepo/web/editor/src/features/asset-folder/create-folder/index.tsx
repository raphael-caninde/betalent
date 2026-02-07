import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useAssetContext } from '@/entities/asset/model/context'
import { useAssetFolderContext } from '@/entities/asset-folder/model/context'
import { usePageContext } from '@/entities/page/model/context'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { ModalBase, ModalBody, ModalContainer, ModalHeader } from '@/shared/ui/modal'

export const CreateFolder = NiceModal.create(() => {
  const { actions: assetFolderActions, snapshot: assetFolderSnapshot } = useAssetFolderContext()
  const { state: assetState } = useAssetContext()
  const { snapshot: pageSnapshot } = usePageContext()
  const { visible, remove } = useModal()

  const [folderName, setFolderName] = useState('')

  function invalidateFilters() {
    assetState.getAssetFilters.shouldInvalidate = true
  }

  async function handleCreate() {
    const { isSuccess } = await assetFolderActions.create({
      name: folderName,
      projectId: pageSnapshot.show.data!.projectId,
    })

    if (isSuccess) {
      invalidateFilters()
      remove()
    }
  }

  return (
    <ModalBase open={visible} onClose={remove} contentClassName="max-w-[808px]">
      <ModalContainer>
        <ModalHeader title="Criar nova pasta">
          <Button
            className="max-w-[166px]"
            disabled={!folderName.trim() || assetFolderSnapshot.create.isLoading}
            onClick={() => void handleCreate()}
          >
            Criar
          </Button>
        </ModalHeader>

        <ModalBody className="px-[88px]">
          <div className="flex flex-col gap-4">
            <label htmlFor="create-folder" className="font-semibold text-black-base text-xs">
              Nome da pasta
            </label>
            <Input
              id="create-folder"
              value={folderName}
              placeholder="Digite aqui..."
              onChange={(event) => setFolderName(event.target.value)}
            />
          </div>
        </ModalBody>
      </ModalContainer>
    </ModalBase>
  )
})
