import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useAssetFolderContext } from '@/entities/asset-folder/model/context'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { ModalBase, ModalBody, ModalContainer, ModalHeader } from '@/shared/ui/modal'

export const FolderSettings = NiceModal.create(() => {
  const { actions: assetFolderActions, snapshot: assetFolderSnapshot } = useAssetFolderContext()
  const { visible, remove } = useModal()

  const [folderName, setFolderName] = useState(assetFolderSnapshot.currentFolder.name || '')

  async function handleSave() {
    const { isSuccess } = await assetFolderActions.update(assetFolderSnapshot.currentFolder.id!, {
      name: folderName,
      isGlobal: assetFolderSnapshot.currentFolder.isGlobal || false,
    })

    if (isSuccess) {
      remove()
    }
  }

  async function handleRemove() {
    const { isSuccess } = await assetFolderActions.delete(assetFolderSnapshot.currentFolder.id!)

    if (isSuccess) {
      remove()
    }
  }

  return (
    <ModalBase open={visible} onClose={remove} contentClassName="max-w-[808px]">
      <ModalContainer>
        <ModalHeader title={`Editar pasta ${assetFolderSnapshot.currentFolder.name || ''}`}>
          <div className="flex w-1/3 gap-4">
            <Button
              color="red"
              className="max-w-[166px]"
              disabled={
                !folderName.trim() ||
                assetFolderSnapshot.update.isLoading ||
                assetFolderSnapshot.delete.isLoading
              }
              onClick={() => void handleRemove()}
            >
              Excluir
            </Button>
            <Button
              className="max-w-[166px]"
              disabled={
                assetFolderSnapshot.update.isLoading || assetFolderSnapshot.delete.isLoading
              }
              onClick={() => void handleSave()}
            >
              Salvar
            </Button>
          </div>
        </ModalHeader>

        <ModalBody className="px-[88px]">
          <div className="flex flex-col gap-4">
            <label htmlFor="" className="font-semibold text-black-base text-xs">
              Nome da pasta
            </label>
            <Input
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
