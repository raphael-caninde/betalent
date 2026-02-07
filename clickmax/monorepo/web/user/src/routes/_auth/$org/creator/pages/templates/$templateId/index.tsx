import { Button } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Pages } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import type { ListPageRequest } from '@/services/pages/pages-contract'
import { usePageListQuery, useShowPageInfoQuery } from '@/services/pages/use-pages-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreatePageDrawer } from '@/store/drawers/open-drawers'
import { pageFiltersStore } from '@/store/ducks/page-filters'
import { openExceededModal } from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const Route = createFileRoute('/_auth/$org/creator/pages/templates/$templateId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('TemplatePages', { returnObjects: true })
  const tPages = translations('Pages.Header', { returnObjects: true })
  const tCreators = translations('Creator', { returnObjects: true })
  const { orgSlug, projectSlug, templateId } = useRouterHook()
  const { data: showPageInfo } = useShowPageInfoQuery({
    pageId: templateId,
  })
  const { data } = useUserQuery()
  const { filters } = useSnapshot(pageFiltersStore)
  const keys = ['column', 'order', 'funnelId', 'type']
  const { data: listAll } = usePageListQuery({
    ...buildPayload(keys, filters, {
      page: filters.page,
      perPage: filters.perPage,
    }),
    projectSlug,
  } as unknown as ListPageRequest)

  const limitReached = data?.access?.features?.pages
    ? (listAll?.data?.length ?? 0) >= data?.access?.features?.pages
    : false

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: tCreators.breadcrumb,
      link: `/${orgSlug}/creator`,
    },
    {
      label: tPages.breadcrumb,
      link: `/${orgSlug}/creator/pages/templates`,
    },
    {
      label: showPageInfo?.name,
      link: `/${orgSlug}/creator/pages/templates/${templateId}`,
    },
  ]

  return (
    <LayoutContainer
      title={showPageInfo?.name}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button
          size="small"
          className="flex items-center gap-3"
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA criar',
              event_category: 'pages',
            })

            if (limitReached) {
              void openExceededModal({ type: 'pages' })
              return
            }
            void openCreatePageDrawer()
          }}
        >
          {t.Header.create}

          <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
            <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
              <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
            </div>
          </div>
        </Button>
      }
    >
      <Pages.Template />
    </LayoutContainer>
  )
}
