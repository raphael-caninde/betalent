import { BadgeIcon, Button } from '@clickmax/ui'
import { funnelFilters, funnelTemplateData } from '@clickmax/ui-config'
import { Link } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import DropdownPortal from '@/components/atoms/dropdown-portal-v2'
import ElevioModal from '@/components/molecules/elevio-modal'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export default function Templates() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Templates', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const { data: user } = useUserQuery()
  const [categories, setCategories] = useState<string[]>([])
  const [filterCategories, setFilterCategories] = useState<string[]>([])
  const [steps, setSteps] = useState<number[]>([])
  const [filterSteps, setFilterSteps] = useState<number[]>([])

  const identifyGroup = useCallback((type: string) => {
    for (const [group, types] of Object.entries(funnelFilters)) {
      if (types[type]) {
        return group
      }
    }
    return null
  }, [])

  const title = useCallback(
    (group: string): string => {
      switch (group) {
        case 'leadsOrContacts':
          return t.Group.leadsOrContacts
        case 'sales':
          return t.Group.sales
        case 'event':
          return t.Group.event
        case 'highTicket':
          return t.Group.ticket
        default:
          return ''
      }
    },
    [t.Group],
  )

  const filteredTemplates = useMemo(() => {
    return (funnelTemplateData ?? []).filter((item) => {
      const itemGroup = identifyGroup(item.id || '')
      const categoryFilter =
        filterCategories.length === 0 || (itemGroup && filterCategories.includes(itemGroup))
      const stepFilter = filterSteps.length === 0 || filterSteps.includes(item.steps)
      return categoryFilter && stepFilter
    })
  }, [funnelTemplateData, filterCategories, filterSteps, identifyGroup])

  const availableSteps = useMemo(() => {
    const templatesByCategories = (funnelTemplateData ?? []).filter((item) => {
      const itemGroup = identifyGroup(item.id || '')
      return filterCategories.length === 0 || (itemGroup && filterCategories.includes(itemGroup))
    })

    const stepSet = new Set<number>()
    templatesByCategories.forEach((item) => stepSet.add(item.steps))
    return Array.from(stepSet).sort((a, b) => a - b)
  }, [funnelTemplateData, filterCategories, identifyGroup])

  const availableCategories = useMemo(() => {
    const templatesBySteps = (funnelTemplateData ?? []).filter((item) => {
      return filterSteps.length === 0 || filterSteps.includes(item.steps)
    })

    const categorySet = new Set<string>()
    templatesBySteps.forEach((item) => {
      const group = identifyGroup(item.id || '')
      if (group) {
        categorySet.add(group)
      }
    })
    return Array.from(categorySet)
  }, [funnelTemplateData, filterSteps, identifyGroup])

  const allCategories = useMemo(() => {
    const categorySet = new Set<string>()
    ;(funnelTemplateData ?? []).forEach((item) => {
      const group = identifyGroup(item.id || '')
      if (group) {
        categorySet.add(group)
      }
    })
    return Array.from(categorySet)
  }, [funnelTemplateData, identifyGroup])

  useEffect(() => {
    setSteps(availableSteps)
  }, [availableSteps])

  useEffect(() => {
    const filteredCategories = allCategories.filter(
      (category) => filterSteps.length === 0 || availableCategories.includes(category),
    )
    setCategories(filteredCategories)
  }, [allCategories, availableCategories, filterSteps])

  const rows = useMemo(() => {
    const newData = Object.entries(
      Object.groupBy(
        filteredTemplates
          .filter((item) => identifyGroup(item.id || ''))
          .map((item) => ({
            ...item,
            group: identifyGroup(item.id || ''),
          })),
        (item) => item.group || '',
      ),
    )
      .map(([id, data]) => ({
        id,
        title: title(id),
        data:
          data?.map((item) => ({
            id: item.id,
            name: t.Content[item.id as keyof typeof t.Content].title,
            description: t.Content[item.id as keyof typeof t.Content].description,
            imageUrl: item.imageUrl,
            gradientImageUrl: item.gradientImageUrl,
            steps: item.steps,
            category: item.type,
          })) || [],
      }))
      .sort((a, b) => {
        const GROUP_ORDER = {
          leadsOrContacts: 0,
          sales: 1,
          event: 2,
          highTicket: 3,
        } as const
        return (
          (GROUP_ORDER[a.id as keyof typeof GROUP_ORDER] ?? 999) -
          (GROUP_ORDER[b.id as keyof typeof GROUP_ORDER] ?? 999)
        )
      })

    return newData
  }, [filteredTemplates, t.Content, identifyGroup, title])

  const handleCategoryFilter = useCallback((category: string, checked: boolean) => {
    if (checked) {
      setFilterCategories((prev) => [...prev, category])
    } else {
      setFilterCategories((prev) => prev.filter((item) => item !== category))
    }
  }, [])

  const handleStepFilter = useCallback((step: number, checked: boolean) => {
    if (checked) {
      setFilterSteps((prev) => [...prev, step])
    } else {
      setFilterSteps((prev) => prev.filter((s) => s !== step))
    }
  }, [])

  const filterByCategoryOptions = useMemo(
    () => [
      {
        component: categories?.map((item, index) => (
          <div className="flex items-center justify-between p-3 pl-4" key={item}>
            <Checkbox
              id={`${index}-category`}
              checked={filterCategories.includes(item)}
              containerClass="gap-3"
              labelClass="font-inter font-normal text-[#484D4B] text-sm"
              label={title(item)}
              onCheckedChange={(checked) => handleCategoryFilter(item, checked as boolean)}
            />
          </div>
        )),
      },
    ],
    [categories, filterCategories, title, handleCategoryFilter],
  )

  const filterByStepOptions = useMemo(
    () => [
      {
        component: steps?.map((item, index) => (
          <div className="flex items-center justify-between p-3 pl-4" key={item}>
            <Checkbox
              id={`${index}-step`}
              checked={filterSteps.includes(item)}
              containerClass="gap-3"
              labelClass="font-inter font-normal text-[#484D4B] text-sm"
              label={t.stepCount.replace('{count}', item.toString())}
              onCheckedChange={(checked) => handleStepFilter(item, checked as boolean)}
            />
          </div>
        )),
      },
    ],
    [steps, filterSteps, t.stepCount, handleStepFilter],
  )

  const showFurionTemplate =
    user?.access?.features?.plan_type === 'freemium' ||
    user?.access?.mainPlanType === 'freemium' ||
    user?.access?.secondaryPlansTypes?.includes('freemium')

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-col gap-6 rounded-2xl bg-blend-linear-burn p-5 sm:p-template-padding sm:pb-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <DropdownPortal
              options={filterByCategoryOptions}
              clearButtonFunction={() => setFilterCategories([])}
              selectAllButtonFunction={() => setFilterCategories(categories)}
              disabledSelectAllButton={filterCategories?.length === categories?.length}
              disabledClearButton={filterCategories?.length === 0}
            >
              {t.Filter.Category.placeholder}
            </DropdownPortal>

            <DropdownPortal
              options={filterByStepOptions}
              clearButtonFunction={() => setFilterSteps([])}
              selectAllButtonFunction={() => setFilterSteps(steps)}
              disabledSelectAllButton={filterSteps?.length === steps?.length}
              disabledClearButton={filterSteps?.length === 0}
            >
              {t.Filter.Step.placeholder}
            </DropdownPortal>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-3">
          {showFurionTemplate && (
            <div className="relative flex w-full flex-col gap-4 rounded-2xl bg-funnels-furion p-6">
              <span className="font-bold font-plus-jakarta-sans text-[#565c61] text-[18px] text-lg leading-6 tracking-tight md:text-xl">
                {t.Funnel.Group.furion}
              </span>

              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <div className="flex h-full min-h-[500px] w-full min-w-0 flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-[0px_0px_0px_3.5px_rgba(0,0,0,0.05)] md:gap-10 md:p-6">
                  <div className="flex flex-col gap-4 md:gap-5">
                    <img
                      src="/images/funnel-maquina-milionaria.png"
                      alt="Funil Especial Máquina Milionária"
                      className="h-auto w-full rounded-lg object-cover"
                    />

                    <span className="!leading-snug font-plus-jakarta-sans font-semibold text-[20px] text-base md:text-lg">
                      {t.Funnel.Furion.title}
                    </span>

                    <p className="font-inter font-normal text-[#a1a1aa] text-xs">
                      {t.Funnel.Furion.description}
                    </p>

                    <span className="font-inter font-semibold text-[#52525b] text-xs tracking-tight">
                      {t.totalStep.replace('{count}', '4')}
                    </span>
                  </div>

                  <Link to="/import-funnel/sqnk9S0Q">
                    <Button
                      size="small"
                      variant="ghost"
                      className="relative flex max-h-[40px] min-w-full items-center"
                    >
                      <span className="mx-auto flex-1 text-center">{t.import}</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {rows?.map((group) => (
            <div
              className="relative z-[0] flex w-full flex-col gap-4 rounded-2xl bg-funnels-row p-6"
              key={group.id}
            >
              <div className="absolute inset-0 z-[1] rounded-xl bg-[#f7f6f7]" />

              <span className="z-[2] font-bold font-plus-jakarta-sans text-[#565c61] text-[18px] text-lg leading-6 tracking-tight md:text-xl">
                {group.title}
              </span>

              <div className="z-[2] grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {(group.data || []).map((item) => (
                  <div
                    className="flex h-full min-h-[470px] w-full min-w-0 flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-[0px_1px_4px_rgba(0,0,0,0.16),_0px_0px_0px_4px_rgba(0,0,0,0.04)] md:gap-10 md:p-6"
                    key={item.id}
                  >
                    <div className="flex flex-col gap-4 md:gap-5">
                      <img
                        src={item.gradientImageUrl}
                        alt={item.name}
                        className="aspect-[2.1] h-auto w-full rounded-lg object-cover"
                      />

                      <h3 className="!leading-snug truncate font-plus-jakarta-sans font-semibold text-[#262626] text-[16px] md:text-lg">
                        {t.name.replace('{name}', item.name)}
                      </h3>

                      <p className="line-clamp-4 font-inter font-normal text-[#a1a1aa] text-[12px] leading-tight">
                        {item.description}
                      </p>

                      <span className="font-inter font-semibold text-[#52525b] text-xs tracking-tight">
                        {t.totalStep.replace('{count}', item.steps.toString())}
                      </span>
                    </div>

                    <Link to={`/${orgSlug}/creator/funnels/templates/${item.id}`}>
                      <Button
                        size="small"
                        variant="ghost"
                        className="relative flex max-h-[40px] min-w-full items-center hover:bg-[#e2e1e1]"
                      >
                        <span className="mx-auto flex-1 text-center">{t.select}</span>
                        {user?.access?.features?.plan_type === 'freemium' && (
                          <BadgeIcon colorScheme="dark">
                            <img src="/images/pro.png" alt="Ícone Pro" className="h-4 w-4" />
                          </BadgeIcon>
                        )}
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <ElevioModal category="Funis" />
    </div>
  )
}
