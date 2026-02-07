import { Button, Icons, Input, Label, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { ImageDropzone } from '@/components/atoms/image-dropzone'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useCreateFlowMutation } from '@/services/flows/use-flow-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

interface SelectProps {
  id: string
  value: string
}

export const CreateAutomationTemplateModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const acceptFormats = { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] }

  const navigate = useNavigate()
  const { orgSlug, projectSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Automations.Template.Create', {
    returnObjects: true,
  })
  const tToast = translations('CreateWorkflow.Body.Toast', {
    returnObjects: true,
  })
  const [listError, setListError] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<SelectProps | null>(null)
  const [image, setImage] = useState<string | undefined>(undefined)

  const { projectId } = useRouterHook()
  const { mutateAsync } = useCreateFlowMutation()

  const schema = z.object({
    name: z.string().nonempty('Nome obrigatório'),
    description: z.string().nonempty('Nome obrigatório'),
  })

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'all',
  })

  const handleClose = () => {
    close()
    reset()
  }

  const onSubmit = handleSubmit(async (data) => {
    if (!selectedCategory) {
      setListError(true)
      appToast.error({
        title: t.Toast.title,
        description: t.Toast.descriptionCategory,
      })
      return
    }

    try {
      await mutateAsync(
        {
          name: data.name,
          projectId: projectId,
          category: selectedCategory.id as 'atendimento',
          goal: data.description,
          icon: image,
        },
        {
          onSuccess: (data) => {
            appToast.success({
              title: tToast.title,
              description: tToast.description,
            })

            handleClose()
            void navigate({
              to: `/${orgSlug}/creator/automations/${projectSlug}/${data.id}/editor`,
            })
          },
        },
      )
    } catch (_error) {
      appToast.error({
        title: t.Toast.title,
        description: t.Toast.descriptionError,
      })
    }
  })

  const isEmptyName = watch('name')

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex max-h-[95vh] w-full max-w-[640px] gap-2 overflow-y-scroll px-10 pt-10 pb-[64px] [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <Modal.Title className="-tracking-[0.48px] font-semibold text-2xl text-black-base leading-[120%]">
            {t.title}
          </Modal.Title>
          <form onSubmit={onSubmit} className="flex h-full flex-col gap-16 pt-14">
            <div className="flex flex-col gap-4">
              <Label className="font-medium text-sm">{t.name}</Label>
              <Input.Field
                {...register('name')}
                id="name"
                placeholder={t.typeHerePlaceholder}
                className="rounded-lg border border-gray-300 shadow-none"
                error={'name' in errors}
              />

              <Label className="font-medium text-sm">{t.description}</Label>
              <Input.Field
                {...register('description')}
                id="description"
                placeholder={t.typeHerePlaceholder}
                className="rounded-lg border border-gray-300 shadow-none"
                error={'description' in errors}
              />

              <Label className="font-medium text-sm">{t.category}</Label>
              <Select.Root
                items={Object.keys(t.Categories).map((category) => ({
                  id: category,
                  value: t.Categories[category as 'vendas'],
                }))}
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setSelectedCategory(selectedItem as SelectProps)
                  }
                }}
              >
                <Select.Button
                  className={cn(
                    'items-center rounded-lg border border-gray-300 bg-white px-6 py-[11px]',
                    'placeholder: text-[#989EA4]',
                  )}
                  placeholder={t.categoryPlaceholder}
                  hasError={listError}
                >
                  {({ selectedItem, items, isOpen, placeholder }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {isOpen && items.length > 0 ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List
                  className={cn(
                    'max-h-[232px] max-w-xl rounded-lg border border-gray-400 bg-white p-0 transition-all',
                  )}
                >
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item w-full truncate px-4 py-6"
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
                    ))
                  }
                </Select.List>
              </Select.Root>

              <ImageDropzone
                accept={acceptFormats}
                image={image}
                onUpload={setImage}
                onRemove={() => setImage('')}
                hideLabel
              />
            </div>
            <div className="mt-auto flex w-full flex-row items-center gap-4">
              <Button
                type="button"
                variant="outlined"
                size="large"
                className="font-manrope text-[13px] text-black-base"
                onClick={handleClose}
              >
                {t.cancel}
              </Button>
              <Button type="submit" variant="solid" size="large" disabled={!isEmptyName}>
                {t.create}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
