import { Button, Tabs } from '@clickmax/ui'
import { Globe } from '@phosphor-icons/react'
import { createFileRoute, Link, Outlet, useNavigate, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import useRouterHook from '@/hook/use-router'
import type { DomainListPayload } from '@/repository/domain-repository'
import { useDomainListMutation } from '@/services/domains/use-domain-mutation'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { useUserQuery } from '@/services/user/use-user-query'
import { domainFiltersActions } from '@/store/ducks/domain-filters'
import { openExceededModal } from '@/store/modals/open-modals'
import buildPayload from '@/utils/buildPayload'

export const Route = createFileRoute('/_auth/$org/creator/domains/_domain-layout')({
  component: LayoutComponent,
})

function LayoutComponent() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting', { returnObjects: true })
  const th = translations('Domains.Header', { returnObjects: true })

  const { isDomainsTerms, isDomainsConnections, isDomainsScripts } = useRouterHook()

  const params = useParams({ strict: false })
  const domainId = params?.domainId || '-'
  const { orgSlug } = useRouterHook()
  const { data: showDomainData } = useShowDomainQuery({ domainId })

  const breadcrumb = [
    {
      icon: <Globe />,
      label: 'Domínios',
      link: `/${orgSlug}/creator/domains`,
    },
    {
      icon: <Icons.FolderV2 />,
      label: 'Configurar domínio',
      link: `/${orgSlug}/creator/domains`,
    },
  ]

  if (isDomainsScripts) {
    breadcrumb.push({
      icon: <Icons.FolderV2 />,
      label: 'Scripts',
      link: `/${orgSlug}/creator/domains/${domainId}/scripts`,
    })
  }

  if (isDomainsConnections) {
    breadcrumb.push({
      icon: <Icons.FolderV2 />,
      label: t.connections,
      link: `/${orgSlug}/creator/domains/${domainId}/connections`,
    })
  }

  if (isDomainsTerms) {
    breadcrumb.push({
      icon: <Icons.FolderV2 />,
      label: t.terms,
      link: `/${orgSlug}/creator/domains/${domainId}/terms`,
    })
  }

  const navigate = useNavigate()

  const { mutate: listAll } = useDomainListMutation()

  const getDomainList = () => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    listAll(
      buildPayload(keys, {
        page: 1,
        perPage: 10,
      }) as DomainListPayload,
    )
  }

  useEffect(() => {
    domainFiltersActions.reset()
    getDomainList()
  }, [])

  const { data: user } = useUserQuery()

  const limitReached = user?.access?.features?.plan_type === 'freemium'

  const handleCreateDomain = () => {
    if (limitReached) {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/creator/domains/create`,
    })
  }

  const handleBuyDomain = () => {
    if (limitReached) {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/creator/domains/buy`,
    })
  }

  return (
    <LayoutContainer
      title="Configurar domínio"
      breadcrumb={breadcrumb}
      buttonChildren={
        <div className="flex justify-end gap-10">
          <Button
            size="large"
            variant="outlined"
            onClick={handleBuyDomain}
            className="flex min-w-[168px] gap-3"
          >
            <Icons.CartDomains
              width={24}
              height={24}
              className="stroke-black-base transition-colors"
            />
            {th.buy}
          </Button>

          <Button size="large" onClick={handleCreateDomain} className="flex min-w-[179px] gap-3">
            {th.create}

            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <Icons.Plus className="h-3 w-3 stroke-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Button>
        </div>
      }
    >
      <div>
        <Tabs.TabsGroup>
          <Tabs.TabItem active={!isDomainsTerms && !isDomainsConnections && !isDomainsScripts}>
            <Link to={`/${orgSlug}/creator/domains/${domainId}`}>{t.details}</Link>
          </Tabs.TabItem>
          {showDomainData?.status === 'connected' && (
            <>
              <Tabs.TabItem active={isDomainsScripts}>
                <Link to={`/${orgSlug}/creator/domains/${domainId}/scripts`}>Scripts</Link>
              </Tabs.TabItem>
              <Tabs.TabItem active={isDomainsConnections}>
                <Link to={`/${orgSlug}/creator/domains/${domainId}/connections`}>
                  <p className="z-20">{t.connections}</p>
                </Link>
              </Tabs.TabItem>
              {/* <Tabs.TabItem active={isDomainsTerms}>
                <Link to={`/${orgSlug}/creator/domains/${domainId}/terms`}>
                  <p className="z-20">{t.terms}</p>
                </Link>
              </Tabs.TabItem> */}
            </>
          )}
        </Tabs.TabsGroup>
        <div className="w-full rounded-b-2xl bg-[#FCFCFDCC] p-5">
          <Outlet />
        </div>
      </div>
    </LayoutContainer>
  )
}
