import { Button, Icons as IconsDS, Skeleton } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Leads } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateTagModal, openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/leads/tags')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Tags', { returnObjects: true })

  const { data: tags, isPending } = useListTagsQuery()
  const { orgSlug } = useRouterHook()
  const { data: user } = useUserQuery()

  const breadcrumb = [
    {
      icon: <Icons.TagsV2 />,
      label: t.Header.breadcrumb,
      link: `/${orgSlug}/leads/tags`,
    },
  ]

  const displayTextLeads =
    tags && `${tags?.length} ${tags?.length > 1 ? t.Body.selectTags : t.Body.selectTags2}`

  const limitReached = user?.access?.features?.tags
    ? (tags?.length ?? 0) >= user?.access?.features?.tags
    : false

  return (
    <LayoutContainer
      breadcrumb={breadcrumb}
      title={
        <div className="flex flex-col items-start gap-2">
          <p className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl">
            {t.titlePage}
          </p>
          {isPending ? (
            <Skeleton className="h-[20px] w-[314px] rounded-lg" />
          ) : (
            tags && (
              <p className="font-inter font-normal text-[#828282] text-base leading-tight">
                {t.Body.totalLabel} <b className="text-gray-950">{displayTextLeads}</b>
              </p>
            )
          )}
        </div>
      }
      buttonChildren={
        <Button
          size="small"
          className="flex items-center gap-3 text-nowrap py-3"
          onClick={() => {
            if (limitReached) {
              void openExceededModal({ type: 'tags' })
              return
            }
            void openCreateTagModal()
          }}
        >
          {t.Body.addTag}
          <div className="rounded-full bg-slate-12 p-[6px]">
            <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
          </div>
        </Button>
      }
    >
      <Leads.Tags.Body />
    </LayoutContainer>
  )
}
