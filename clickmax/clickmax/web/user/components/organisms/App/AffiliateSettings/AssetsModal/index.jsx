'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { projectActions } from '@/store/ducks/project'
import { assetsActions } from '@/store/ducks/assets'
import AssetsList from './AssetsList'
import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { useTranslations } from 'next-intl'

export default function MoveAsset () {
  const t = useTranslations('SelectMaterialsDrawer.AssetModal')

  const {
    assets,
    modal: { id },
  } = useSnapshot(globalStore)

  const { projectSlug } = useParams()

  const [projectId, setProjectId] = useState()
  const [folderId, setFolderId] = useState()
  const [selectedAssetsIds, setSelectedAssetsIds] = useState([])

  useEffect(() => {
    if (projectSlug) {
      const handleProjectId = async () => {
        const { response } = await projectActions.show({ projectSlug })

        if (response) {
          assetsActions.listAllFolders({ projectId: response?.id })
          assetsActions.listAll({ page: 1, perPage: 1000, projectId: response?.id, ...(folderId && { folderId }) })
          setProjectId(response?.id)
        }
      }
      handleProjectId()
    }
  }, [projectSlug, folderId])

  useEffect(() => {
    if (folderId) {
      const handlFolderId = async () => {
        assetsActions.listAll({ page: 1, perPage: 1000, projectId, ...(folderId && { folderId }) })
      }
      handlFolderId()
    }
  }, [folderId])

  const handleClose = () => {
    modalActions.close()
    setSelectedAssetsIds([])
    setFolderId()
  }

  const handleSaveAssets = async () => {
    affiliatesConfigsActions.setAssets(selectedAssetsIds)
    handleClose()
  }

  return (
    <Modal.Root open={id === Modals.ASSETS}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='w-full flex flex-wrap p-0 min-w-[1007px] rounded-b-2xl'>
          <div className='w-full flex justify-between items-center p-6 relative'>
            <button onClick={handleClose} className='absolute right-0 -top-10 w-6 h-6 rounded-full flex items-center justify-center bg-[#F9FAFB]'>X</button>
            <Modal.Title>{t('title')}</Modal.Title>

            <Modal.Action>
              <Button
                type='button'
                size='large'
                colorScheme='primary'
                disabled={selectedAssetsIds.length === 0}
                onClick={handleSaveAssets}
                >
                {t('add')} {selectedAssetsIds.length > 0 && selectedAssetsIds.length} {t('files')}
              </Button>
            </Modal.Action>
          </div>
          <div className='w-full flex bg-gray-100 min-h-[540px] rounded-b-2xl'>
            <div className='w-full max-w-[250px] flex flex-col gap-4 p-4 h-full rounded-bl-2xl'>
              {assets.listAllFolders.data &&
                assets.listAllFolders.data.length > 0 &&
                assets.listAllFolders.data.map(folder => (
                  <div key={folder.id} onClick={() => { if (folder.isGlobal) { setFolderId() } else { setFolderId(folder.id) } }} className='flex gap-2 items-center cursor-pointer'>
                    <Icons.Folder
                      width={20}
                      height={20}
                      className="flex min-w-[20px] min-h-[20px] stroke-gray-900"
                    />
                    <p className={cn('text-xs font-extrabold text-gray-900 hover:text-primary-600 truncate', (folder.id === folderId || (folder.isGlobal && !folderId)) && 'text-primary-600')}>{folder.isGlobal ? t('title') : folder.name}</p>
                  </div>
                ))}
            </div>
            <div className='w-full bg-white px-6 pt-6 rounded-br-2xl mt-0.5'>
              <AssetsList projectId={projectId} folderId={folderId} selectedAssetsIds={selectedAssetsIds} setSelectedAssetsIds={setSelectedAssetsIds} />
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
