import { Button, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/atoms/chip'
import { useSheet } from '@/hook/use-sheet'
import TagsSchema from '@/schemas/tags'
import {
  useCreatetagMutation,
  useSetTagsOnKanbanSettingsMutation,
} from '@/services/crm/use-crm-mutation'
import { useGetFirstKanbanSettingsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

const defaultColors = [
  '#A821D8',
  '#006CEA',
  '#05FFF0',
  '#2FE21F',
  '#FA2D00',
  '#F88600',
  '#FFD600',
  '#B8B8B8',
  '#1b0570',
]

export const CreateTagsDrawer = NiceModal.create(({ kanban }: { kanban: boolean }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('CreateTags', {
    returnObjects: true,
  })

  const { data: showFirstKanbanSettings } = useGetFirstKanbanSettingsQuery()

  const { mutateAsync: createTag, isPending: isPendingCreateTag } = useCreatetagMutation()

  const { mutateAsync: setTagsOnKanbanSettings } = useSetTagsOnKanbanSettingsMutation()

  const {
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
    formState: { isSubmitSuccessful },
  } = useForm({
    resolver: zodResolver(TagsSchema.tags),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const newData = {
      name: data.name,
      color: data.color.replace(/#/g, ''),
    }

    await createTag(newData, {
      onSuccess: (response) => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        if (kanban && showFirstKanbanSettings) {
          void setTagsOnKanbanSettings({
            id: showFirstKanbanSettings.id,
            tags: [...showFirstKanbanSettings.tags.map((tag) => tag.id), response?.id],
          })
        }
        close()
      },
    })
  })

  useEffect(() => {
    if (isSubmitSuccessful || !open) reset({ name: '', color: '' })
  }, [isSubmitSuccessful, open, reset])

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col pr-12 sm:max-w-[470px]">
        <SheetHeader className="pb-10">
          <SheetTitle>{t.title}</SheetTitle>
        </SheetHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void onSubmit(e)
          }}
          className="flex flex-col justify-between"
        >
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <Label className="font-medium text-black-base text-sm">{t.name}</Label>
              <Input.Field placeholder={t.placeholderName} {...register('name')} />
            </div>
            <hr />
            <div className="flex flex-col gap-6">
              <Label className="font-medium text-black-base text-sm">{t.selectColor}</Label>
              <div className="flex items-center gap-2">
                {defaultColors.map((color) => (
                  <Button
                    type="button"
                    key={color}
                    className={cn(
                      'h-8 w-8 rounded',
                      watch('color') === color && 'ring-4 ring-primary-900',
                    )}
                    style={{ backgroundColor: color }}
                    onClick={() => setValue('color', color)}
                  />
                ))}
              </div>
              <div className="flex items-center gap-4">
                <p className="font-medium text-gray-500 text-sm">{t.setColor}</p>
                <Input.Field
                  defaultValue="#"
                  maxLength={7}
                  className="max-w-[155px] px-[14px] py-[10px]"
                  onChange={(e) => setValue('color', e.target.value)}
                />
              </div>
            </div>
            {watch('color') && watch('name') && (
              <>
                <hr />
                <Chip badgeColor={watch('color')}>{watch('name')}</Chip>
              </>
            )}
          </div>
          <SheetFooter
            className={cn('mt-auto flex justify-center gap-4 pt-9 sm:flex-col sm:items-center')}
          >
            <Button
              type="submit"
              disabled={isPendingCreateTag}
              isLoading={isPendingCreateTag}
              className="min-w-[286px] px-6 py-4"
            >
              {t.create}
            </Button>
            <Button
              type="button"
              onClick={close}
              variant="outlined"
              className="min-w-[286px] text-primary-800"
            >
              {t.cancel}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
})
