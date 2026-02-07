import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import Body from '@/components/organisms/mobile-access/create/body'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/settings/mobile-access/create/')({
  component: CreatePage,
})

function CreatePage() {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <Icons.MobileAccess width={18} height={18} />,
      label: 'Settings',
      link: `/${orgSlug}/settings/profile`,
    },
    {
      label: t.title,
      link: `/${orgSlug}/settings/mobile-access`,
    },
    {
      label: t.Create.title,
      link: `/${orgSlug}/settings/mobile-access/create`,
    },
  ]

  return (
    <LayoutContainer title={t.Create.title} breadcrumb={breadcrumb}>
      <Body />
    </LayoutContainer>
  )
}
