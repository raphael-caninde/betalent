import { Button, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as IconPhosphor from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { Item } from '@/components/atoms/select/select-types'
import Switch from '@/components/atoms/switch'
import { useSheet } from '@/hook/use-sheet'
import ProjectSchema, { type ProjectEntitySchemaType } from '@/schemas/project'
import { cn } from '@/shared/lib/classnames'

export interface AddEntityModalProps {
  entityName: string
  items: Item[]
  onSubmit: (data: { selectedIds: string[]; includeProducts?: boolean }) => void
  showIncludeProducts?: boolean
  descriptionProduct?: string
}

export const AddEntityModal = NiceModal.create(
  ({
    entityName,
    items,
    onSubmit,
    showIncludeProducts = false,
    descriptionProduct,
  }: AddEntityModalProps) => {
    const { visible, close } = useSheet()
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const { t: translations } = useTranslation()
    const t = translations('Project.Entity', { returnObjects: true })

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          setIsDropdownOpen(false)
        }
      }
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }, [])

    const handleClose = () => close()

    const { handleSubmit, watch, setValue } = useForm<ProjectEntitySchemaType>({
      resolver: zodResolver(ProjectSchema.entity),
    })

    const selectedIds = watch('selectedIds')
    const includeProducts = watch('includeProducts')

    const handleSelect = (selectedItem: Item) => {
      if (!selectedIds?.includes(selectedItem.id)) {
        const newSelected = [...(selectedIds ?? []), selectedItem.id]
        setValue('selectedIds', newSelected)
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="min-w-[640px]">
            <form onSubmit={handleSubmit(onSubmit)} className="w-full">
              <div className="flex w-full flex-col gap-5">
                <div className="flex items-center justify-between">
                  <Modal.Title className="text-start font-semibold text-[#1C2024] text-base">
                    {t.add} {entityName}
                  </Modal.Title>
                  <button onClick={handleClose} type="button">
                    <IconPhosphor.X width={24} height={24} className="text-[#989EA4]" />
                  </button>
                </div>

                <Select.Root
                  key={selectedIds?.join(',')}
                  onSelectedItemChange={({ selectedItem }) => {
                    if (selectedItem) {
                      handleSelect(selectedItem as Item)
                    }
                  }}
                  isOpen={isDropdownOpen}
                  items={items}
                >
                  <div
                    className="relative"
                    ref={menuRef}
                    onClick={() => setIsDropdownOpen(true)}
                    onKeyDown={(e) => e.key === 'Enter' && handleClose()}
                  >
                    <Select.Button
                      placeholder={`${t.placeholder} ${entityName}`}
                      className={cn(
                        'items-center rounded-[14px] border-none bg-[#FCFCFD] px-6 py-[18px] shadow-default-input',
                        {
                          'px-4': selectedIds?.length > 0,
                        },
                      )}
                    >
                      {({ placeholder }) => (
                        <>
                          <div className="flex w-full items-center gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedIds?.length > 0 ? (
                                <div className="flex w-full items-center justify-between">
                                  <div className="flex flex-wrap gap-2">
                                    {selectedIds?.map((selectedId) => {
                                      const entity = items.find(
                                        (f) => f.id.toString() === selectedId,
                                      )
                                      return (
                                        <div
                                          key={selectedId}
                                          className="flex items-center gap-2 rounded-lg bg-[#F1F2F2] p-2 px-3"
                                        >
                                          <p className="max-w-[430px] truncate text-[#565C61] text-sm">
                                            {entity?.value}
                                          </p>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setValue(
                                                'selectedIds',
                                                selectedIds.filter((id) => id !== selectedId),
                                              )
                                            }
                                          >
                                            <IconPhosphor.X className="min-h-1.5 min-w-1.5 cursor-pointer text-[#313335]" />
                                          </button>
                                        </div>
                                      )
                                    })}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setValue('selectedIds', [])
                                      setIsDropdownOpen(false)
                                    }}
                                    className="flex min-h-6 min-w-6 items-center justify-center rounded-full bg-[#1F2123]"
                                  >
                                    <IconPhosphor.X className="min-h-1.5 min-w-1.5 text-[#EDEEEF]" />
                                  </button>
                                </div>
                              ) : (
                                placeholder
                              )}
                            </p>
                          </div>
                        </>
                      )}
                    </Select.Button>
                    <Select.List className="rounded-lg border-[#0000001F] border-t bg-[#FBFBFB]">
                      {({ highlightedIndex, getItemProps, items }) =>
                        items.map((item, index) => {
                          return (
                            <li
                              className="cm-select-item truncate py-2 pr-4 pl-5 text-[#989EA4]"
                              value={item.value}
                              key={item.id}
                              data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                              {...getItemProps({
                                item: { id: item.id, value: item.value },
                                index,
                              })}
                            >
                              {item.value}
                            </li>
                          )
                        })
                      }
                    </Select.List>
                  </div>
                </Select.Root>
                {showIncludeProducts && (
                  <div className="flex items-center gap-4 rounded-lg border border-[#00000014] p-3">
                    <Switch
                      enabled={includeProducts ?? false}
                      hasIcon
                      className={cn({
                        '!bg-[#F4F5F5]': !includeProducts,
                        '!bg-[#1F2123]': includeProducts,
                      })}
                      onChange={(e) => setValue('includeProducts', e)}
                    />
                    <div className="flex flex-col gap-0.5">
                      <p className="font-semibold text-[#565C61]">{t.includeProducts}</p>
                      <p className="text-[#565C61] text-sm">{descriptionProduct}</p>
                    </div>
                  </div>
                )}

                <div className="flex w-full justify-end gap-4 text-[#1F2123] text-sm">
                  <Button className="min-w-[152px]" type="submit">
                    {t.addEntity} {entityName}
                  </Button>
                </div>
              </div>
            </form>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
