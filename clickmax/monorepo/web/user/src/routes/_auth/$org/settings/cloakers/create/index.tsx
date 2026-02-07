import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import Body from '@/components/organisms/create-cloaker/body'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/settings/cloakers/create/')({
  component: CreateCloakerPage,
})

function CreateCloakerPage() {
  const { t: translations } = useTranslation()
  const t = translations('CreateCloaker', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <Icons.FolderV2 />,
      label: 'Profile',
      link: `/${orgSlug}/settings/profile`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: 'Cloakers',
      link: `/${orgSlug}/settings/cloakers`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: t.Header.title,
      link: `/${orgSlug}/settings/cloakers/create`,
    },
  ]

  return (
    <LayoutContainer title={t.Header.title} breadcrumb={breadcrumb}>
      <Body />
    </LayoutContainer>
  )
}
