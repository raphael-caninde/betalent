import { BadgeIcon, Button, Icons } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import useRouterHook from '@/hook/use-router'
import { useListFlowTemplateQuery } from '@/services/automations/use-automation-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { appToast } from '@/shared/ui/toast'
import { Loading } from './loading'

export default function Body() {
  const { t: translations } = useTranslation()
  const { data, isLoading } = useListFlowTemplateQuery({ page: 1 })
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const { data: user } = useUserQuery()

  const tFilters = translations('Automations.Template.Filter', { returnObjects: true })
  const { t: tCategories } = useTranslation(undefined, {
    keyPrefix: 'Automations.Template.Create.Categories',
  })
  const tNotFound = translations('Automations.NotFound', { returnObjects: true })
  const tBody = translations('Automations.Body', { returnObjects: true })
  const categoriesEnum = translations('Automations.Template.Create.Categories', {
    returnObjects: true,
  })
  const tWrongCategory = translations('Automations.Template.Create', { returnObjects: true })
  const [categories, setCategories] = useState<string[]>([])
  const [filterCategories, setFilterCategories] = useState<string[]>([])

  const isEmptyState = data?.data.length === 0

  function handleImportTemplate(shareId: string | undefined) {
    if (!shareId) {
      appToast.error({
        title: tBody.import.error.title,
        description: tBody.import.error.description,
      })
    }
    void navigate({
      to: `/${orgSlug}/creator/automations/templates/import/${shareId}`,
    })
  }

  const rows = useMemo(() => {
    const groupedData = Object.entries(
      Object.groupBy(data?.data || [], (item) => item.category || 'outro'),
    ).map(([category, items]) => ({
      id: category,
      title: Object.hasOwn(categoriesEnum, category)
        ? tCategories(category as keyof typeof categoriesEnum)
        : tWrongCategory.wrongCategory,
      data: items,
    }))

    setCategories(groupedData.map((item) => item.id))

    return filterCategories?.length
      ? groupedData.filter((item) => filterCategories.includes(item.id))
      : groupedData
  }, [data, filterCategories])

  const filterByCategoryOptions = [
    {
      component: categories?.map((item, index) => (
        <div className="flex items-center justify-between p-3 pl-4" key={item}>
          <Checkbox
            id={`${index}-category`}
            checked={filterCategories.includes(item)}
            containerClass="gap-3"
            labelClass="font-inter font-normal text-[#484D4B] text-sm"
            label={
              Object.hasOwn(categoriesEnum, item)
                ? tCategories(item as keyof typeof categoriesEnum)
                : tWrongCategory.wrongCategory
            }
            onCheckedChange={(checked) => {
              if (checked) {
                setFilterCategories((prev) => [...prev, item])
              } else {
                setFilterCategories((prev) => prev?.filter((item2) => item2 !== item))
              }
            }}
          />
        </div>
      )),
    },
  ]

  if (isLoading) {
    return <Loading />
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-col gap-6 rounded-2xl bg-blend-linear-burn sm:p-4 sm:pb-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        {!isEmptyState && (
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <DropdownPortal
                options={filterByCategoryOptions}
                clearButtonFunction={() => setFilterCategories([])}
                selectAllButtonFunction={() => setFilterCategories(categories)}
                disabledSelectAllButton={filterCategories?.length === categories?.length}
                disabledClearButton={filterCategories?.length === 0}
              >
                {tFilters.Category.placeholder}
              </DropdownPortal>
            </div>
          </div>
        )}

        {isEmptyState && (
          <div className="flex flex-col">
            <div className="flex flex-col gap-8 py-[216px]">
              <span className="text-center font-semibold text-3xl text-heading leading-tight">
                {tNotFound.titleTemplate}
              </span>
              <span className="text-center font-semibold text-base text-heading leading-tight">
                {tNotFound.description}
              </span>
            </div>

            <div className="flex items-stretch gap-6">
              <div className="flex h-full grow flex-col gap-[108px] rounded-2xl bg-white p-6">
                <span className="font-semibold text-heading text-xl leading-tight">
                  {tNotFound.Card1.title}
                </span>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card1.description1}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card1.description2}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card1.description3}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex h-full grow flex-col gap-[108px] rounded-2xl bg-white p-6">
                <span className="font-semibold text-heading text-xl leading-tight">
                  {tNotFound.Card2.title}
                </span>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card2.description1}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card2.description2}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card2.description3}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex h-full grow flex-col gap-[108px] rounded-2xl bg-white p-6">
                <span className="font-semibold text-heading text-xl leading-tight">
                  {tNotFound.Card3.title}
                </span>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card3.description1}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card3.description2}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icons.Check />
                    <span className="font-medium text-[#4D5258] text-xs leading-tight">
                      {tNotFound.Card3.description3}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isEmptyState && (
          <div className="flex w-full flex-col items-center gap-3">
            {rows?.map((group) => (
              <div
                className="relative flex w-full flex-col gap-4 rounded-2xl p-6 [background:_linear-gradient(0deg,_rgba(255,_255,_255,_0.16)_0%,_rgba(255,_255,_255,_0.16)_100%),_#F4F5F5]"
                key={group.id}
              >
                <span className="font-bold font-plus-jakarta-sans text-[#565c61] text-lg leading-tight tracking-tight md:text-xl">
                  {group.title}
                </span>

                <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-4">
                  {(group.data || []).map((item) => (
                    <div
                      className="flex h-full w-full flex-col justify-between gap-4 rounded-2xl bg-white p-4 shadow-[0px_0px_0px_3.5px_rgba(0,0,0,0.05)] md:gap-10 md:p-6"
                      key={item.id}
                    >
                      <div className="flex flex-col gap-4 md:gap-5">
                        <img
                          src={item.icon || '/images/import-workflow-v2.webp'}
                          alt={tCategories(item.id as keyof typeof categoriesEnum)}
                          className="h-[160px] w-full rounded-lg object-cover"
                        />

                        <span className="!leading-snug truncate font-plus-jakarta-sans font-semibold text-[#262626] text-base md:text-lg">
                          {item.name}
                        </span>

                        <p className="line-clamp-4 font-inter font-normal text-[#a1a1aa] text-xs leading-tight">
                          {item.goal}
                        </p>
                      </div>

                      <Button
                        size="small"
                        variant="ghost"
                        className="relative flex max-h-[40px] min-w-full items-center"
                        onClick={() => handleImportTemplate(item.shareId)}
                      >
                        <span className="mx-auto flex-1 text-center">{tBody.select}</span>

                        {user?.access?.features?.plan_type === 'freemium' && (
                          <BadgeIcon colorScheme="dark">
                            <img src="/images/pro.png" alt="Ícone Pro" className="h-4 w-4" />
                          </BadgeIcon>
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
