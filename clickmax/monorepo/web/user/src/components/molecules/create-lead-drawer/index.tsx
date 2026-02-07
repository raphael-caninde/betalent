import type {
  CreateLeadManualBody,
  ListLeadsWithKanbanGroupedByTags2xxDataItem,
} from '@clickmax/crm-sdk'
import { Button, Icons, Input, InternationalPhoneInput, Label, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { Country as CountryCode } from 'react-phone-number-input'
import Checkbox from '@/components/atoms/checkbox'
import { Chip } from '@/components/atoms/chip'
import type { Item } from '@/components/atoms/select/select-types'
import * as AccordionFilter from '@/components/molecules/accordion-filter'
import { useSheet } from '@/hook/use-sheet'
import LeadSchema from '@/schemas/lead'
import { useCreateLeadsMutation } from '@/services/crm/use-crm-mutation'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'

export const CreateLeadDrawer = NiceModal.create(
  ({ tag }: { tag: ListLeadsWithKanbanGroupedByTags2xxDataItem }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('Leads.Body.CreateContact', {
      returnObjects: true,
    })

    const [selectedTags, setSelectedTags] = useState<ListLeadsWithKanbanGroupedByTags2xxDataItem[]>(
      [],
    )
    const [isOpen, setIsOpen] = useState(false)
    const [country, setCountry] = useState<CountryCode>('BR')

    const { data: listAllTags } = useListTagsQuery()

    const { mutateAsync: createLeads } = useCreateLeadsMutation()

    const {
      register,
      handleSubmit,
      setValue,
      watch,
      reset,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(LeadSchema.create),
      mode: 'all',
    })

    const handleSelectChange = (selectedItem: Item) => {
      if (selectedItem) {
        const isAlreadySelected = selectedTags.some((tag) => tag.tagId === selectedItem.id)

        if (!isAlreadySelected) {
          const newSelectedTags = [
            ...selectedTags,
            selectedItem,
          ] as ListLeadsWithKanbanGroupedByTags2xxDataItem[]
          setSelectedTags(newSelectedTags)
          setValue(
            'tagIds',
            newSelectedTags.map((tag) => tag.tagId),
          )
        }
      }
    }

    const removeSelectedTag = (id: string) => {
      setValue('tagIds', [])
      setSelectedTags(selectedTags.filter((tag) => tag.tagId !== id))
    }

    const check = watch('terms')

    useEffect(() => {
      if (tag) {
        setSelectedTags([tag])
        setValue('tagIds', [tag.tagId])
      }
    }, [tag])

    const handleClose = () => {
      close()
      reset()
    }

    const onSubmit = handleSubmit(async (data) => {
      await createLeads(data as CreateLeadManualBody, {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })

          handleClose()
        },
      })
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent side="right" className="flex h-full flex-col sm:max-w-[490px]">
          <SheetHeader>
            <SheetTitle>{t.title}</SheetTitle>
          </SheetHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmit(e)
            }}
            className="flex h-full flex-col"
          >
            <div className="mt-10 flex h-full flex-col gap-8">
              <div className="flex flex-col gap-4">
                <Label htmlFor="name" className="font-medium text-sm">
                  {t.name}
                </Label>
                <Input.Field
                  {...register('name')}
                  id="name"
                  placeholder={t.namePlaceholder}
                  error={'name' in errors}
                />
              </div>
              <div className="flex flex-col gap-4">
                <Label htmlFor="email" className="font-medium text-sm">
                  {t.email}
                </Label>
                <Input.Field
                  {...register('email')}
                  id="email"
                  placeholder={t.emailPlaceholder}
                  error={'email' in errors}
                />
              </div>
              <div className="flex w-full flex-col gap-4">
                <Label htmlFor="telephone" className="font-medium text-sm">
                  {t.telephone}
                </Label>
                <InternationalPhoneInput
                  wrapperClassName="w-full px-0 [&>div]:rounded-[14px]"
                  selectedItem={watch('telephone')}
                  setCountry={setCountry}
                  setSelectedItem={(value) => {
                    setValue('telephone', value)
                  }}
                  country={country}
                  hasError={!!errors?.telephone}
                />
              </div>
              <div className="flex w-full items-center gap-4">
                <Checkbox
                  checkboxClass="min-w-[24px]"
                  label={<p className="font-medium text-black-base text-xs">{t.check}</p>}
                  onCheckedChange={(checked) => {
                    setValue('terms', checked)
                  }}
                />
              </div>
              <div>
                <AccordionPrimitive.Root
                  className="w-full border-[#D9D9D9] border-t pt-5"
                  type="single"
                  defaultValue={tag?.tagId && 'item-1'}
                  collapsible
                >
                  <AccordionFilter.AccordionItem
                    value="item-1"
                    className={cn(isOpen || tag ? 'overflow-visible' : 'overflow-hidden')}
                  >
                    <AccordionFilter.AccordionTrigger>
                      <p className="font-manrope font-semibold text-base text-black-base leading-[120%]">
                        {t.tag}
                      </p>
                    </AccordionFilter.AccordionTrigger>
                    <AccordionFilter.AccordionContent
                      className={cn(isOpen || tag ? 'overflow-visible' : 'overflow-hidden')}
                      childrenClassName="px-0 gap-4"
                      onAnimationEnd={(e) => {
                        if (e.animationName === 'slideDown') {
                          setIsOpen(true)
                        } else if (e.animationName === 'slideUp') {
                          setIsOpen(false)
                        }
                      }}
                    >
                      <Label className="font-medium text-sm">{t.tagDescription}</Label>
                      <Select.Root
                        onSelectedItemChange={({ selectedItem }) => {
                          if (selectedItem) {
                            handleSelectChange(selectedItem as Item)
                          }
                        }}
                        selectedItem={{
                          id: selectedTags[0]?.tagId ?? '',
                          value: selectedTags[0]?.tagName ?? '',
                        }}
                        items={
                          listAllTags?.map((item) => ({
                            id: item.id,
                            value: item.name,
                            color: item.color,
                          })) || []
                        }
                      >
                        <div className="relative">
                          <Select.Button
                            className="items-center rounded-full border-gray-400 bg-white px-6 py-[11px]"
                            hasError={'tags' in errors}
                          >
                            {({ selectedItem, isOpen, placeholder }) => (
                              <>
                                <div className="flex w-full items-center gap-2 truncate">
                                  <p className="cm-select-text-button">
                                    {selectedItem ? selectedItem.value : placeholder}
                                  </p>
                                </div>
                                {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                              </>
                            )}
                          </Select.Button>
                          <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                            {({ highlightedIndex, getItemProps, items }) =>
                              items.map((item, index) => (
                                <li
                                  className="cm-select-item truncate py-2 pr-4 pl-5"
                                  value={item.value}
                                  key={item.id}
                                  data-state={
                                    highlightedIndex === index ? 'selected' : 'unselected'
                                  }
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
                        </div>
                      </Select.Root>
                      <div className="flex flex-wrap gap-2">
                        {selectedTags.map((tag) => (
                          <Chip
                            key={tag.tagId}
                            badgeColor={`#${tag.tagColor}`}
                            onDelete={() => removeSelectedTag(tag.tagId)}
                            size="small"
                          >
                            {tag.tagName}
                          </Chip>
                        ))}
                      </div>
                    </AccordionFilter.AccordionContent>
                  </AccordionFilter.AccordionItem>
                </AccordionPrimitive.Root>
              </div>
            </div>
            <div className="mt-auto flex w-full flex-col items-center gap-4">
              <Button type="submit" variant="solid" size="large" disabled={!check}>
                {t.add}
              </Button>
              <button
                type="button"
                className="font-manrope text-[13px] text-primary-800"
                onClick={handleClose}
              >
                {t.cancel}
              </button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    )
  },
)
