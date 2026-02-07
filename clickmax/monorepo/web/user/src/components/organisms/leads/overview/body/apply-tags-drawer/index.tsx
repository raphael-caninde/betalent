import { Button, Icons as IconsDs, Input, Label, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import TagsSchema from '@/schemas/tags'
import {
  useApplyMassTagsToLeadsMutation,
  useCreatetagMutation,
} from '@/services/crm/use-crm-mutation'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { leadsControllersStore } from '@/store/ducks/leads-controllers'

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

export const ApplyTagsDrawer = NiceModal.create(({ kanban }: { kanban: boolean }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('CreateTags', {
    returnObjects: true,
  })
  const t2 = translations('LeadHistory.Drawer', {
    returnObjects: true,
  })

  const [selectDrawerAction, setSelectDrawerAction] = useState<
    'initial' | 'createTag' | 'editTag' | 'applyTag'
  >('applyTag')

  const [selectedList, setSelectedList] = useState<{ id: string; value: string; color: string }[]>(
    [],
  )

  const { selectedLeadsId, selectedKanbanLeadsId } = useSnapshot(leadsControllersStore)

  const { data: tagsData } = useListTagsQuery()
  const { mutateAsync: createTag } = useCreatetagMutation()

  const { mutateAsync: applyMassTagsToLeads } = useApplyMassTagsToLeadsMutation()

  const handleClose = () => {
    close()
    setSelectDrawerAction('applyTag')
    setSelectedList([])
    reset()
  }

  const { handleSubmit, register, watch, setValue, reset } = useForm({
    resolver: zodResolver(TagsSchema.tags),
    mode: 'all',
  })

  const onCreateTag = handleSubmit(async (data) => {
    const newData = {
      name: data.name,
      color: data.color.replace(/#/g, ''),
    }
    await createTag(newData, {
      onSuccess: (response) => {
        const kanbanLeads = kanban ? selectedKanbanLeadsId.map((lead) => lead.id) : []

        const batchApplyTagsToLeadsBody = {
          tagIds: [response.id],
          leadIds: kanban ? kanbanLeads : [...selectedLeadsId],
        }

        void applyMassTagsToLeads(batchApplyTagsToLeadsBody, {
          onSuccess: () => {
            appToast.success({
              title: t2.Toast.title,
              description: t2.Toast.description,
            })
            handleClose()
            return
          },
        })
      },
    })
  })

  const onApplyTag = async () => {
    const tagsPayload = selectedList?.map((tag) => tag.id) || []
    const kanbanLeads = kanban ? selectedKanbanLeadsId.map((lead) => lead.id) : []

    const batchApplyTagsToLeadsBody = {
      tagIds: tagsPayload,
      leadIds: kanban ? kanbanLeads : [...selectedLeadsId],
    }

    await applyMassTagsToLeads(batchApplyTagsToLeadsBody, {
      onSuccess: () => {
        appToast.success({
          title: t2.Toast.title,
          description: t2.Toast.description,
        })
        handleClose()
      },
    })
  }

  const selectedColor = watch('color')
  const selectedName = watch('name')

  const tagDrawer = {
    applyTag: (
      <>
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <Label className="font-medium text-black-base text-sm">{t2.selectTitle}</Label>
            <Select.Root
              items={
                tagsData?.map((list) => ({
                  id: list.id,
                  value: list.name,
                })) || []
              }
              onSelectedItemChange={({ selectedItem }) => {
                const item = selectedItem as {
                  id: string
                  value: string
                  color: string
                }
                if (!selectedList?.some((item) => item.id === selectedItem?.id)) {
                  if (!selectedItem) return

                  setSelectedList((prevState = []) => (item ? [...prevState, item] : prevState))
                }
              }}
            >
              <div className="relative w-full max-w-[556px]">
                <Select.Button
                  className={cn(
                    'items-center rounded-3xl border border-gray-400 bg-white px-6 py-[11px]',
                    tagsData?.length === 0 && 'cursor-not-allowed hover:border-gray-400',
                  )}
                  placeholder={t2.placeholder}
                >
                  {({ selectedItem, items, isOpen, placeholder }) => (
                    <>
                      <div className="flex w-full items-center gap-2 truncate">
                        <p className="cm-select-text-button">
                          {selectedItem ? selectedItem.value : placeholder}
                        </p>
                      </div>
                      {isOpen && items.length > 0 ? <IconsDs.UpArrow /> : <IconsDs.ArrowDown />}
                    </>
                  )}
                </Select.Button>
                <Select.List
                  className={cn(
                    'absolute mt-[8px] max-h-[232px] rounded-3xl border border-gray-400 bg-white p-0 transition-all',
                    tagsData?.length === 0 && 'hidden',
                  )}
                >
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => {
                      return (
                        <li
                          className="cm-select-item truncate px-4 py-6"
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
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-4">
              {selectedList?.map((tag, index) => (
                <div
                  key={tag.color}
                  className="flex max-w-max items-center gap-3 rounded-[32px] px-4 py-[8px]"
                  style={{ backgroundColor: `#${tag.color}` }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      const newSelectedList = [...selectedList]
                      newSelectedList.splice(index, 1)
                      setSelectedList(newSelectedList)
                    }}
                  >
                    <Icons.Close2 />
                  </button>
                  <p className="max-w-[97px] truncate font-medium text-sm text-white leading-none">
                    {tag.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    ),
    createTag: (
      <>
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
                    selectedColor === color && 'ring-4 ring-primary-900',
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
          {selectedColor && selectedName && (
            <>
              <hr />
              <div className="flex w-max max-w-[201px] items-center gap-3 rounded-[32px] bg-gray-100 px-4 py-[10px]">
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: selectedColor }} />
                <p className="max-w-[141px] truncate font-medium text-primary-900 text-sm leading-none">
                  {selectedName}
                </p>
              </div>
            </>
          )}
        </div>
      </>
    ),
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col justify-between sm:max-w-[490px]">
        <form onSubmit={onCreateTag} className="flex flex-col justify-between">
          <SheetHeader className="pb-[65px]">
            <SheetTitle>
              {t2.title2}
              <span className="ml-4 rounded-md border border-gray-300 bg-white px-[6px] py-[2px] text-center text-gray-700 text-xs leading-[150%]">
                {selectedLeadsId.length}{' '}
                {selectedLeadsId.length > 1 ? t2.selectedContacts : t2.selectedContact}
              </span>
            </SheetTitle>
          </SheetHeader>
          <div className="mb-10 flex justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectDrawerAction('applyTag')}
              className={cn(
                'flex h-[101px] max-h-[101px] w-full min-w-[174px] max-w-[50%] flex-col items-start justify-center gap-10 rounded-lg border border-gray-300 px-3',
                selectDrawerAction === 'applyTag' && 'border-[2px] border-primary-700',
              )}
            >
              <Icons.Tags2 width={24} height={24} />
              <p className="-tracking-[0.06px] text-black-base text-xs leading-[120%]">
                {t2.applyTag}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSelectDrawerAction('createTag')}
              className={cn(
                'flex h-[101px] max-h-[101px] w-full min-w-[174px] max-w-[50%] flex-col items-start justify-center gap-10 rounded-lg border border-gray-300 px-3',
                selectDrawerAction === 'createTag' && 'border-[2px] border-primary-700',
              )}
            >
              <Icons.Plus2 />
              <p className="-tracking-[0.06px] text-black-base text-xs leading-[120%]">
                {t2.createTag}
              </p>
            </button>
          </div>
          {tagDrawer[selectDrawerAction as keyof typeof tagDrawer]}
        </form>
        <SheetFooter className={cn('gap-4 sm:flex-col sm:items-center sm:justify-center')}>
          {selectDrawerAction === 'createTag' ? (
            <Button
              type="submit"
              onClick={() => onCreateTag()}
              className="min-w-[286px] px-6 py-4"
              disabled={['initial'].includes(selectDrawerAction)}
            >
              {t.create}
            </Button>
          ) : (
            <Button
              type="submit"
              onClick={() => onApplyTag()}
              className="min-w-[286px] px-6 py-4"
              disabled={selectDrawerAction === 'initial' || selectedList?.length === 0}
            >
              {t2.apply}
            </Button>
          )}
          <Button
            type="button"
            variant="outlined"
            onClick={handleClose}
            className="min-w-[286px] text-primary-800 ring-0"
          >
            {t.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
