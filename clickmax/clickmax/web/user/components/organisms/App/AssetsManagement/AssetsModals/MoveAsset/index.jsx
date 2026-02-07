'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Icons, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useState } from 'react'
import { useErrors } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Modal, Button, Label, Select } from '@clickmax/ui'

export default function MoveAsset () {
  const t = useTranslations('ProjectSetting.Assets.Modals.MoveAsset')

  const [folderId, setFolderId] = useState()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    assets: { edit, listAllFolders },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const editAsset = async () => {
    const { isSuccess, error } = await globalActions.assets.edit({
      id: info.id,
      payload: {
        folderId,
        alt: info.alt,
        name: info.name,
      }
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={id === Modals.MOVE_ASSET} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.FolderArrow width={40} height={40} className='w-10 h-10' />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='font-medium'>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name" className='font-medium'>
              {t('name')}
              </Label>
            </Modal.Description>
            <Select.Root
              items={listAllFolders.data.filter(item => !item?.isGlobal)}
              onSelectedItemChange={({ selectedItem }) => {
                if (!selectedItem) {
                  return
                }
                setFolderId(selectedItem.id)
              }}
            >
              <div className='relative menu-scroll w-full'>
                <Select.Button
                  placeholder={t('inputPlaceholder')}
                  className={cn(
                    'border rounded-full border-[#B7C2D2] h-[56px] mb-[6px] p-6 flex items-center gap-4 mt-4',
                  )}
                >
                  {({ isOpen, selectedItem }) => (
                    <>
                      <p className='text-sm font-medium truncate'>
                        {selectedItem
                          ? selectedItem?.name
                          : t('inputPlaceholder')}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-subtitle',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform',
                          )}
                        />
                      }
                    </>
                  )}
                </Select.Button>
                <Select.List className='bg-white border rounded-lg max-h-[250px] p-0'>
                  {({ highlightedIndex, getItemProps, items }) => (
                    <>
                      {items.map((item, index) => (
                        <li
                          className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                          key={item.id}
                          data-state={
                            highlightedIndex === index
                              ? 'selected'
                              : 'unselected'
                          }
                          {...getItemProps({
                            item: { id: item.id, value: item.name },
                            index,
                          })}
                        >
                          <div className='w-full text-start'>
                            <p className='text-heading text-base truncate'>
                              {item.name}
                            </p>
                          </div>
                        </li>
                      ))}
                    </>
                  )}
                </Select.List>
              </div>
            </Select.Root>
          </div>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
                >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': edit.isLoading || !folderId
                })}
                colorScheme='primary'
                disabled={edit.isLoading || !folderId}
                onClick={editAsset}>
                {edit.isLoading ? <Spinner className="w-5 h-5" /> : t('move')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
