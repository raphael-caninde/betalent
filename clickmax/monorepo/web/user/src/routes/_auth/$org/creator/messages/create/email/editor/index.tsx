import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Messages } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/creator/messages/create/email/editor/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Messages.Header', { returnObjects: true })
  const tEmail = translations('CreateEmail', { returnObjects: true })
  const tMessages = translations('Messages', { returnObjects: true })

  const breadcrumb = [
    {
      icon: <IconsAtoms.Send className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/messages/email`,
    },
    {
      label: tMessages.Header.title,
      link: `/${orgSlug}/creator/messages/create`,
    },
    {
      label: tEmail.Header.title,
      link: `/${orgSlug}/creator/messages/create/email/editor`,
    },
  ]

  return (
    <LayoutContainer title={tEmail.Header.title} breadcrumb={breadcrumb}>
      <Messages.EmailEditor />
    </LayoutContainer>
  )
}
