import { Button, Icons as IconsUi, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as IconPhosphor from '@phosphor-icons/react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import ProjectSchema, { type ProjectConfigSchemaType } from '@/schemas/project'
import { cn } from '@/shared/lib/classnames'

export const ConfigProjectModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Project.Config', { returnObjects: true })

  const handleClose = () => close()

  const { register, handleSubmit } = useForm<ProjectConfigSchemaType>({
    resolver: zodResolver(ProjectSchema.config),
  })

  const onSubmit = () => {
    // handleClose()
  }

  const mockAfilliateCodes = [
    {
      id: 1,
      value: '8226a9adb9143fec291171d91b9818d377daac4ec99262089a4da2b0616adaSe',
    },
  ]

  const handleSelect = () => {}

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="min-w-[640px] p-10">
          <button onClick={handleClose} type="button" className="flex w-full justify-end">
            <IconPhosphor.X width={24} height={24} className="text-[#989EA4]" />
          </button>
          <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <div className="border-[#00000014] border-b pt-8 pb-4">
                  <Modal.Title className="text-start font-bold text-3xl text-[#1F2123]">
                    {t.title}
                  </Modal.Title>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-bold text-[#1C2024] text-sm">{t.namePlaceholder}</Label>
                <Input.AdornmentWrapper
                  leftAdornment={
                    <Input.Adornment className="border-none bg-transparent py-3">
                      <Icons.Folder2 width={20} height={20} fill="#60646C" />
                    </Input.Adornment>
                  }
                  className={cn('cm-input-password w-full')}
                >
                  <Input.Field className="text-[#1C2024]" {...register('name')} />
                </Input.AdornmentWrapper>
              </div>
              <div className="flex flex-col gap-2">
                <Label className="font-bold text-[#1C2024] text-sm">
                  {t.descriptionPlaceholder}
                </Label>
                <TextArea {...register('description')} />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <Label className="font-bold text-[#1C2024] text-sm">{t.linkPlaceholder}</Label>
                  <Icons.Info width={20} height={20} stroke="#313335" />
                </div>
                <Input.Field {...register('link')} />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <Label className="font-bold text-[#1C2024] text-sm">
                    {t.affiliateNamePlaceholder}
                  </Label>
                  <Icons.Info width={20} height={20} stroke="#313335" />
                </div>
                <Input.Field {...register('affiliateName')} />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <Label className="font-bold text-[#1C2024] text-sm">
                    {t.affiliateCodePlaceholder}
                  </Label>
                  <Icons.Info width={20} height={20} stroke="#313335" />
                </div>
                <Select.Root
                  onSelectedItemChange={({ selectedItem }) => {
                    if (selectedItem) {
                      handleSelect()
                    }
                  }}
                  items={mockAfilliateCodes}
                >
                  <div className="relative">
                    <Select.Button className="items-center rounded-[14px] border-none bg-[#FCFCFD] px-6 py-[15px] shadow-default-input">
                      {({ selectedItem, isOpen }) => (
                        <>
                          <div className="flex w-full items-center gap-2 truncate">
                            <p className="cm-select-text-button">
                              {selectedItem ? selectedItem.value : ''}
                            </p>
                          </div>
                          {isOpen ? <IconsUi.UpArrow /> : <IconsUi.ArrowDown />}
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
              </div>
              <div className="flex w-full justify-end gap-4 text-[#1F2123] text-sm">
                <Button className="min-w-[152px] bg-[#0000000A] shadow-none" onClick={handleClose}>
                  {t.cancel}
                </Button>
                <Button className="min-w-[152px]" type="submit">
                  {t.save}
                </Button>
              </div>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
