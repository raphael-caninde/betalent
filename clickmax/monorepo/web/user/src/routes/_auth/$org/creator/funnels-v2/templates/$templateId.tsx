import { Button } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Funnels } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'

export const Route = createFileRoute('/_auth/$org/creator/funnels-v2/templates/$templateId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels', { returnObjects: true })
  const tCreators = translations('Creator', { returnObjects: true })

  const { orgSlug, templateId } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: orgSlug,
      link: `/${orgSlug}/creator`,
    },
    {
      label: tCreators.breadcrumb,
      link: `/${orgSlug}/creator`,
    },
    {
      label: t.Header.breadcrumb,
      link: `/${orgSlug}/creator/funnels`,
    },
    {
      label: t.Templates.breadcrumb,
      link: `/${orgSlug}/creator/funnels/templates`,
    },
    {
      label: t.Template.breadcrumb.replace('{templateName}', templateId),
      link: `/${orgSlug}/creator/funnels/templates/${templateId}`,
    },
  ]

  return (
    <LayoutContainer
      title={templateId}
      description={t.Template.description}
      breadcrumb={breadcrumb}
      buttonChildren={
        <Button size="small" asChild className="flex items-center gap-3">
          <div>
            {t.Template.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRight className="h-3 w-3 stroke-[#D4FF00] transition-colors" />
              </div>
            </div>
          </div>
        </Button>
      }
    >
      <Funnels.Template />
    </LayoutContainer>
  )
}
