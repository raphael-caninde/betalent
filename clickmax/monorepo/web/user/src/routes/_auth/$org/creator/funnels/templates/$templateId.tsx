import { BadgeIcon } from '@clickmax/ui'
import { funnelTemplateData } from '@clickmax/ui-config'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import LayoutContainer from '@/components/molecules/layout-container'
import { Funnels } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'

export const Route = createFileRoute('/_auth/$org/creator/funnels/templates/$templateId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels', { returnObjects: true })
  const { orgSlug, templateId } = useRouterHook()
  const { data: user } = useUserQuery()

  const dataTemplateFunnel = funnelTemplateData?.find((item) => item.id === templateId)

  if (!dataTemplateFunnel) {
    return <></>
  }

  const breadcrumb = [
    {
      icon: <IconsAtoms.Funnelv2 className="size-4" />,
      label: t.Header.breadcrumb,
      link: `/${orgSlug}/creator/funnels`,
    },
    {
      label: t.Templates.breadcrumb,
      link: `/${orgSlug}/creator/funnels/templates`,
    },
    {
      label: t.Templates.name.replace(
        '{name}',
        t.Templates.Content[dataTemplateFunnel.id as keyof typeof t.Templates.Content].title || '',
      ),
      link: `/${orgSlug}/creator/funnels/templates/${templateId}`,
    },
  ]

  return (
    <LayoutContainer
      title={
        <div className="flex items-center gap-2">
          <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl">
            {t.Templates.name.replace(
              '{name}',
              t.Templates.Content[dataTemplateFunnel.id as keyof typeof t.Templates.Content]
                .title || '',
            )}
          </span>
          {user?.access?.features?.plan_type === 'freemium' && (
            <Tooltip message="Especial para assinantes. Faça upgrade para ter acesso completo.">
              <Link to={`/${orgSlug}/settings/profile/plans`}>
                <BadgeIcon colorScheme="dark">
                  <img src="/images/pro.png" alt="Ícone Pro" className="h-4 w-4" />
                </BadgeIcon>
              </Link>
            </Tooltip>
          )}
        </div>
      }
      description={t.Template.description}
      breadcrumb={breadcrumb}
    >
      <Funnels.Template />
    </LayoutContainer>
  )
}
