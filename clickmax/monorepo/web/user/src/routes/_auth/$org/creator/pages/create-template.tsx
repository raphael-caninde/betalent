import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { CreateTemplatePage } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/creator/pages/create-template')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('CreateTemplatePage.Header', { returnObjects: true })
  const tPages = translations('Pages.Header', { returnObjects: true })
  const tCreators = translations('Creator', { returnObjects: true })
  const { orgSlug } = useRouterHook()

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
      link: `/${orgSlug}/creator/pages/create-template`,
    },
  ]

  return (
    <LayoutContainer title={t.breadcrumb} breadcrumb={breadcrumb}>
      <CreateTemplatePage.Body />
    </LayoutContainer>
  )
}
