import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { EditTemplatePage } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/creator/pages/$pageSlug/edit-template')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('EditTemplatePage.Header', { returnObjects: true })
  const tPages = translations('Pages.Header', { returnObjects: true })
  const tCreators = translations('Creator', { returnObjects: true })
  const { orgSlug, pageSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: tCreators.breadcrumb,
      link: `/${orgSlug}/creator`,
    },
    {
      label: tPages.breadcrumb,
      link: `/${orgSlug}/creator/pages`,
    },
    {
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/pages/${pageSlug}/edit-template`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={t.breadcrumb}>
      <EditTemplatePage.Body />
    </LayoutContainer>
  )
}
