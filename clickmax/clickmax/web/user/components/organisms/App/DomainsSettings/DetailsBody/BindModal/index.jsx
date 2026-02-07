'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useEffect, useState } from 'react'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function BindModal () {
  const t = useTranslations('Domains.Bind')
  const [selectedProject, setSelectedProject] = useState()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    domain: { edit },
    filter: { projects },
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.filter.getProjects()
  }, [])

  const handleClose = () => modalActions.close()

  const bindDomain = async () => {
    const { isSuccess, error } = await globalActions.domain.edit({ domainId: info.domainId, pageId: info.pageId, projectId: selectedProject })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }
    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }

  return (
    <Modal.Root open={id === Modals.BIND_DOMAIN} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Paperclip />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='max-w-[200px]'>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Select.Root
              items={projects}
              onSelectedItemChange={({ selectedItem }) => {
                if (!selectedItem) {
                  return
                }
                setSelectedProject(selectedItem.value)
                globalActions.domain.setEdited()
              }}
            >
              <div className='relative menu-scroll w-full'>
                <Select.Button
                  placeholder={t('selectPlaceholder')}
                  className={cn(
                    'border rounded-full border-[#B7C2D2] h-[56px] mb-[6px] p-6 flex items-center gap-4',
                  )}
                >
                  {({ isOpen, selectedItem }) => (
                    <>
                      <p className='text-sm font-medium truncate'>
                        {selectedItem
                          ? selectedItem?.name
                          : t('selectPlaceholder')}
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
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
                onClick={() => {
                  setSelectedProject(undefined)
                  globalActions.domain.setEdited(false)
                  handleClose()
                }}
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                data-cy="bind"
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': !edit.edited
                })}
                colorScheme='red'
                disabled={!edit.edited}
                onClick={bindDomain}>
                {edit.isLoading ? <Spinner className="w-5 h-5" /> : t('bind')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
