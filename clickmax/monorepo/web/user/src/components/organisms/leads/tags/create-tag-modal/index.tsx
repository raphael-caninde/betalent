import { Button, Dropdown, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Tag } from '@/components/atoms/tag'
import { useSheet } from '@/hook/use-sheet'
import TagsSchema from '@/schemas/tags'
import { useCreatetagMutation } from '@/services/crm/use-crm-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

const defaultColors = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#4ADE80',
  '#2DD4BF',
  '#3B82F6',
  '#6366F1',
  '#EC4899',
  '#F43F5E',
  '#D946EF',
  '#8B5CF6',
  '#0EA5E9',
  '#10B981',
  '#84CC16',
]

export const CreateTagModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Tags.CreateTag', {
    returnObjects: true,
  })

  const { mutateAsync: createTag } = useCreatetagMutation()

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(TagsSchema.tags),
    mode: 'onChange',
  })

  const name = watch('name') ?? ''
  const color = watch('color') ?? ''

  const handleClose = () => {
    close()
    reset()
  }

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      name: data.name,
      color: data.color ? data.color.replace(/#/g, '') : '000000',
    }

    await createTag(newData, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        close()
      },
    })
  })

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full max-w-[640px] flex-col items-start sm:max-w-[490px]">
          <div className="flex w-full flex-col">
            <div className="mb-6 flex w-full justify-between">
              <Modal.Title className="font-bold text-[32px]">{t.title}</Modal.Title>
              <button type="button" onClick={handleClose}>
                <Icons.Close width={10} height={10} className="stroke-gray-500" />
              </button>
            </div>
            <div className="h-[1px] w-full bg-[#edefef]" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmit(e)
            }}
            className="mt-[30px] flex h-full w-full flex-col"
          >
            <div className="flex flex-col gap-4">
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="name" className="font-semibold text-sm">
                  {t.tagLabel}
                </Label>
                <Input.Field
                  {...register('name')}
                  id="name"
                  placeholder={t.tagPlaceholder}
                  version="simple"
                  error={'name' in errors}
                />
              </div>
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="color" className="font-semibold text-sm">
                  {t.colorLabel}
                </Label>
                <Dropdown.Root>
                  <Dropdown.Trigger>
                    <div className="relative w-full">
                      <Input.Field
                        {...register('color')}
                        id="color"
                        placeholder={t.colorPlaceholder}
                        version="simple"
                        error={'color' in errors}
                        className="text-left text-sm"
                      />
                      <div
                        className="absolute top-[10px] right-4 h-4 w-4 rounded-full"
                        style={{ backgroundColor: color || '#3B82F6' }}
                      />
                    </div>
                  </Dropdown.Trigger>
                  <Dropdown.Content
                    arrowPadding={500}
                    side="bottom"
                    sideOffset={5}
                    className="z-30 flex w-full max-w-[296px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-4 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
                  >
                    <div className="flex w-full flex-col gap-4">
                      <Label className="font-semibold text-sm">{t.chooseColor}</Label>
                      <div className="flex flex-wrap justify-between gap-4">
                        {defaultColors.map((color) => (
                          <Button
                            type="button"
                            variant="ghost"
                            key={color}
                            className={cn(
                              'h-6 w-6 rounded-full',
                              watch('color') === color &&
                                'border-2 border-white ring-4 ring-[#00000040]',
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => setValue('color', color)}
                          />
                        ))}
                      </div>
                      <Label className="font-semibold text-sm">{t.hexadecimal}</Label>
                      <div className="flex flex-wrap justify-between gap-4">
                        <Input.Field
                          {...register('color')}
                          placeholder="#000000"
                          version="simple"
                          error={'color' in errors}
                        />
                      </div>
                    </div>
                    <Dropdown.Arrow className="fill-white" />
                  </Dropdown.Content>
                </Dropdown.Root>
              </div>
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="color" className="font-semibold text-sm">
                  {t.preview}
                </Label>
                <div className="flex min-h-[72px] items-center justify-center rounded-2xl bg-slate-50 p-4">
                  {name && <Tag style={{ backgroundColor: color || '#3B82F6' }}>{name}</Tag>}
                </div>
              </div>
            </div>
            <div className="mt-8 flex max-h-10 w-full items-center justify-end gap-4">
              <Button
                size="small"
                type="button"
                variant="outlined"
                className="flex max-h-10 items-center border-none px-4 py-[15px]"
                onClick={close}
              >
                {t.cancel}
              </Button>
              <Button
                type="submit"
                size="small"
                disabled={!isValid}
                className="flex max-h-10 items-center px-4 py-[15px]"
              >
                {t.create}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
