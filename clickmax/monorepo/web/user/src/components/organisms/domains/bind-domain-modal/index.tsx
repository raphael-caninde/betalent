import { Button, Icons, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openApplyDomainModal } from '@/store/modals/open-modals'

type BindDomainModalProps = {
  domainId: string
  domainName: string
  pageId: string | null
}

export const BindDomainModal = NiceModal.create(
  ({ domainId, pageId, domainName }: BindDomainModalProps) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('Domains.Bind', {
      returnObjects: true,
    })

    const [selectedProject, setSelectedProject] = useState('')

    const { mutateAsync: editDomain, isPending } = useEditDomainMutation()
    const { data: projects } = useProjectsQuery()

    const bindDomain = async () => {
      const { data } = await editDomain({ domainId, pageId, projectId: selectedProject })

      if (data) {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()

        const projectName = projects?.find((project) => project.id === selectedProject)?.name || ''
        openApplyDomainModal(domainId, domainName, selectedProject, projectName)
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Paperclip />
            </div>
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description className="max-w-[200px]">{t.subtitle}</Modal.Description>
            {projects && projects.length > 0 && (
              <div className="mt-8 w-full">
                <Select.Root
                  onSelectedItemChange={({ selectedItem }) => {
                    if (selectedItem) {
                      setSelectedProject(selectedItem.id as string)
                    }
                  }}
                  items={projects.map((project) => ({
                    ...project,
                    value: project.name,
                  }))}
                >
                  <div className="menu-scroll relative w-full">
                    <Select.Button
                      placeholder={t.selectPlaceholder}
                      className={cn(
                        'mb-[6px] flex h-[56px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6',
                      )}
                    >
                      {({ isOpen, selectedItem }) => (
                        <>
                          <p className="truncate font-medium text-sm">
                            {selectedItem ? selectedItem?.value : t.selectPlaceholder}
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
            )}
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  className="w-full min-w-[160px] max-w-[160px]"
                  size="large"
                  variant="outlined"
                  onClick={() => {
                    setSelectedProject('')
                    close()
                  }}
                >
                  {t.cancel}
                </Button>
              </Modal.Cancel>
              <Button
                data-cy="bind"
                size="large"
                className={cn('w-full min-w-[160px] max-w-[160px]')}
                colorScheme="red"
                disabled={isPending}
                isLoading={isPending}
                onClick={() => void bindDomain()}
              >
                {t.bind}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
