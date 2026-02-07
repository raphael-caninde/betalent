import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { Funnels } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { shareFunnelStore } from '@/store/ducks/share-funnel'
import {
  openCreateTemplateFunnelModal,
  openImportFunnelModal,
  openImportFunnelModalAccess,
  openImportFunnelModalError,
} from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/funnels/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Header', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const { error, token } = useSnapshot(shareFunnelStore)
  const { data: user } = useUserQuery()
  const breadcrumb = [
    {
      icon: <IconsAtoms.Funnelv2 className="size-4" />,
      label: t.breadcrumb,
      link: `/${orgSlug}/creator/funnels`,
    },
  ]

  useEffect(() => {
    if (token) {
      void openImportFunnelModal()
    }
    if (error && !token) {
      void openImportFunnelModalError({ error })
    }
    if (token && user?.access?.plan === 'basic') {
      void openImportFunnelModalAccess()
    }
  }, [error, token, user])

  return (
    <LayoutContainer
      title={t.title}
      breadcrumb={breadcrumb}
      buttonChildren={
        user?.profile.template ? (
          <Button
            size="small"
            onClick={() => {
              void openCreateTemplateFunnelModal()
            }}
            className="flex items-center gap-3"
          >
            {t.createTemplate}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Button>
        ) : (
          <Button size="small" asChild className="flex items-center gap-3">
            <Link to={`/${orgSlug}/creator/funnels/templates`}>
              {t.create}

              <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                  <IconsAtoms.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
                </div>
              </div>
            </Link>
          </Button>
        )
      }
    >
      <Funnels.Body />
    </LayoutContainer>
  )
}
