import { Button, Input, Label, SectionBox, SelectWithSearch, Skeleton } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import TextArea from '@/components/atoms/text-area'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import { FormKeys } from '@/constants/form-keys'
import useRouterHook from '@/hook/use-router'
import { crmRepository } from '@/repository/crm-repository'
import ListsSchema from '@/schemas/lists'
import { useEditListMutation } from '@/services/crm/use-crm-mutation'
import { useGetListAutocompletesQuery, useGetListByIdQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import {
  leadsDrawerFiltersActions,
  leadsDrawerFiltersStore,
} from '@/store/ducks/leads-drawer-filters'

interface AccordionItemProps {
  label: string
  children: JSX.Element
  value: string
}

const AccordionItem: React.FC<AccordionItemProps> = ({ label, value, children }) => {
  const [isOpen, setIsOpen] = useState(true)
  const toggleAccordion = () => {
    setIsOpen((prev) => !prev)
  }

  return (
    <div className="w-full border-[#D9D9D9] border-b pb-4">
      <button
        type="button"
        className="m-0 flex w-full items-center justify-between p-1 text-left focus:outline-none"
        onClick={toggleAccordion}
        aria-expanded={isOpen}
        aria-controls={`accordion-content-${value}`}
      >
        <p className="font-manrope font-semibold text-base text-black-base leading-[120%]">
          {label}
        </p>
        <Icons.ArrowDown
          width={8}
          height={8}
          className={cn('transform transition-transform duration-200', { 'rotate-180': isOpen })}
        />
      </button>
      {isOpen && (
        <div id={`accordion-content-${value}`} className="p-0 pt-6">
          {children}
        </div>
      )}
    </div>
  )
}

type ListEditPageProps = {
  mode: 'new' | 'edit'
}

export default function Body({ mode }: ListEditPageProps) {
  const { t: translations } = useTranslation()
  const t = translations('Lists.EditList', { returnObjects: true })

  const { listId, orgSlug } = useRouterHook()

  const navigate = useNavigate()

  const { data: listData, isLoading } = useGetListByIdQuery(listId)
  const { mutateAsync: editList } = useEditListMutation()
  const { data: listsFilters } = useGetListAutocompletesQuery()
  const { filters } = useSnapshot(leadsDrawerFiltersStore)

  const {
    handleSubmit,
    setValue,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ListsSchema.create),
    mode: 'all',
  })

  const [selectedProjects, setSelectedProjects] = useState<{ id: string; value: string }[]>([])
  const [selectedTags, setSelectedTags] = useState<{ id: string; value: string }[]>([])
  const [previewLeadCount, setPreviewLeadCount] = useState<number | null>(null)

  const displaySubmitText = mode === 'new' ? t.saveNew : t.saveEdit

  useEffect(() => {
    if (listData) {
      setValue('name', listData?.name)
      setValue('description', listData?.description || '')
      setSelectedProjects(
        (listData.filter.projects ?? []).map((project) => ({
          id: project.id,
          value: project.name,
        })),
      )
      setSelectedTags(
        (listData.filter.tags ?? []).map((tag) => ({
          id: tag.id,
          value: tag.name,
        })),
      )

      if (listData.filter) {
        leadsDrawerFiltersActions.setAllFilters(listData ?? {})
      }

      if (listData.filter?.dateRange?.to && listData.filter?.dateRange?.from) {
        leadsDrawerFiltersActions.setFilter('dateRange', {
          to: listData.filter.dateRange.to,
          from: listData.filter.dateRange.from,
        })
      }

      setPreviewLeadCount(listData.leadsCount || 0)
    }
  }, [listData])

  useEffect(() => {
    if (!listId) {
      leadsDrawerFiltersActions.reset()
    }
  }, [listId])

  useEffect(() => {
    if (!listData) return
    if (previewLeadCount === null) return

    /// intencionalmente, só fazemos o sync depois da primeira camada de renderização
    /// visto que o previewLeadCount é inicializado com o valor do leadsCount do listData
    syncPreviewLeadCount()
  }, [selectedProjects, selectedTags])

  const onSubmit = handleSubmit(async (data) => {
    const editListBody = {
      name: data.name,
      description: data?.description,
      favorite: false,
      filter: {
        excludes: filters.excludes ? [...filters.excludes] : [],
        funnels: filters.funnels ? filters.funnels.map((funnel) => funnel.id) : [],
        includes: filters.includes ? [...filters.includes] : [],
        pages: filters.pages ? filters.pages.map((page) => page.id) : [],
        projects: selectedProjects.map((project) => project.id),
        tags: selectedTags.map((tag) => tag.id),
      },
    }

    await editList(
      {
        listId,
        editListBody,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.edit,
            description: t.Toast.editDescription,
          })
          navigate({
            to: `/${orgSlug}/leads/lists`,
          })
        },
      },
    )
  })

  async function syncPreviewLeadCount() {
    try {
      const { count } = await crmRepository.countLeadsInListByFilter({
        excludes: filters.excludes ? [...filters.excludes] : [],
        funnels: filters.funnels ? filters.funnels.map((funnel) => funnel.id) : [],
        includes: filters.includes ? [...filters.includes] : [],
        pages: filters.pages ? filters.pages.map((page) => page.id) : [],
        projects: selectedProjects.map((project) => project.id),
        tags: selectedTags.map((tag) => tag.id),
      })

      setPreviewLeadCount(count)
    } catch (error) {
      console.error(error)
      setPreviewLeadCount(listData?.leadsCount || 0)
    }
  }

  const handleSelectedProjectsChange = (selectedItems: { id: string; value: string }[]) => {
    if (selectedItems) {
      setSelectedProjects(selectedItems)
    }
  }

  const handleSelectedTagsChange = (selectedItems: { id: string; value: string }[]) => {
    if (selectedItems) {
      setSelectedTags(selectedItems)
    }
  }

  if (isLoading)
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
        <Skeleton className="h-[256px] w-full rounded-2xl" />
      </div>
    )

  return (
    <TableBoxShadow className="overflow-visible rounded-2xl p-4">
      <form
        id={FormKeys.EDIT_LIST}
        className="flex w-full flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          void onSubmit()
        }}
      >
        <SectionBox.Assembled
          title={t.BasicsInformations.title}
          subtitle={t.BasicsInformations.subtitle}
          rootClassName="py-8"
        >
          <div className="flex flex-col gap-y-6">
            <div className="flex w-full flex-col gap-2">
              <Label className="font-semibold text-sm">{t.BasicsInformations.name}</Label>
              <Input.Field
                {...register('name')}
                placeholder={t.BasicsInformations.name}
                version="simple"
                error={'name' in errors}
              />
            </div>
            <div className="flex w-full flex-col gap-2">
              <Label className="font-semibold text-sm">{t.BasicsInformations.description}</Label>
              <TextArea
                placeholder={t.BasicsInformations.description}
                {...register('description', {
                  onChange: (e) => {
                    setValue('description', e.target.value)
                  },
                })}
                className="w-full rounded-lg border border-[#DEE0E2] px-3 py-2 text-neutral-900 text-sm shadow-none transition-colors placeholder:text-[#989EA4] focus:outline-none focus:ring-1 focus:ring-slate-700"
              />
            </div>
          </div>
        </SectionBox.Assembled>
        <SectionBox.Assembled title={t.FilterLeads.title} rootClassName="py-8">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#F4F5F570] p-4 font-semibold text-[#565C61] text-sm">
              <div className="flex gap-3">
                <Icons.GroupUsers width={16} height={16} className="stroke-[#565C61]" />
                {t.FilterLeads.numberOfLeads}
              </div>
              <span className="text-[#00AEFF] text-lg">{previewLeadCount}</span>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <AccordionItem value="item-1" label={t.FilterLeads.selectProjectLeads}>
                {listsFilters?.projects && listsFilters?.projects.length > 0 ? (
                  <div className="flex w-full flex-col gap-2">
                    <Label className="font-semibold text-sm">
                      {t.FilterLeads.selectProjectLeads}
                    </Label>
                    <SelectWithSearch.Assembled
                      items={listsFilters.projects.map((project) => ({
                        id: project.id,
                        value: project.name,
                      }))}
                      noItemsLabel={t.FilterLeads.noItemsLabel}
                      onChange={handleSelectedProjectsChange}
                      selectedItems={selectedProjects}
                      placeholder={t.FilterLeads.addProject}
                      hasError={false}
                    />
                  </div>
                ) : (
                  <p className="max-w-[190px] truncate font-medium text-black-base text-sm leading-[150%]">
                    {t.FilterLeads.emptyProjects}
                  </p>
                )}
              </AccordionItem>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <AccordionItem value="item-2" label={t.FilterLeads.filterTagsLeads}>
                {listsFilters?.tags && listsFilters?.tags.length > 0 ? (
                  <div className="flex w-full flex-col gap-2">
                    <Label className="font-semibold text-sm">{t.FilterLeads.addTag}</Label>
                    <SelectWithSearch.Assembled
                      items={listsFilters.tags.map((tag) => ({
                        id: tag.id,
                        value: tag.name,
                      }))}
                      noItemsLabel={t.FilterLeads.noItemsLabel}
                      onChange={handleSelectedTagsChange}
                      selectedItems={selectedTags}
                      placeholder={t.FilterLeads.placeholder}
                      hasError={false}
                    />
                  </div>
                ) : (
                  <p className="max-w-[190px] truncate font-medium text-black-base text-sm leading-[150%]">
                    {t.FilterLeads.emptyTags}
                  </p>
                )}
              </AccordionItem>
            </div>
          </div>
        </SectionBox.Assembled>
        <div className="flex justify-end gap-[10px]">
          <Button
            form={FormKeys.EDIT_LIST}
            type="submit"
            isLoading={false}
            disabled={Object.keys(errors).length > 0}
            className="flex h-12 min-w-[164px] justify-center font-semibold text-sm"
          >
            {displaySubmitText}
          </Button>
        </div>
      </form>
    </TableBoxShadow>
  )
}
