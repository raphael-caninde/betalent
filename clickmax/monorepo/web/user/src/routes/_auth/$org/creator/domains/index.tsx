import { Button } from '@clickmax/ui'
import { Globe } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import NotFoundDomains from '@/components/atoms/not-found/domain/list'
import { DomainSkeleton } from '@/components/atoms/skeletons/domain'
import useDomainColumns from '@/components/molecules/domain-columns'
import { useDomainRows } from '@/components/molecules/domain-rows'
import LayoutContainer from '@/components/molecules/layout-container'
import PaginationStates from '@/components/molecules/pagination-states'
import Table from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import type { DomainListPayload } from '@/repository/domain-repository'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import { useUserQuery } from '@/services/user/use-user-query'
import { domainFiltersActions, domainFiltersStore } from '@/store/ducks/domain-filters'
import { openExceededModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/creator/domains/')({
  component: Domains,
})

function Domains() {
  const { t: translations } = useTranslation()
  const th = translations('Domains.Header', { returnObjects: true })

  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const { filters } = useSnapshot(domainFiltersStore)

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data: domains, isPending } = useDomainListQuery({
    ...(filters as unknown as DomainListPayload),
    page,
    perPage,
  })

  const { data: user } = useUserQuery()

  useEffect(() => {
    domainFiltersActions.reset()
  }, [page, perPage])

  useEffect(() => {
    if (filters.refetch) {
      domainFiltersActions.set('refetch', false)
    }
  }, [filters.refetch])

  const rows = useDomainRows(domains)
  const columns = useDomainColumns()

  const breadcrumb = [
    {
      icon: <Globe />,
      label: 'Domínios',
      link: `/${orgSlug}/creator/domains`,
    },
  ]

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
      title="Domínios"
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
      breadcrumb={breadcrumb}
    >
      {isPending && <DomainSkeleton />}

      {domains && domains.data?.length === 0 && filters.selectedFilters.length === 0 && (
        <NotFoundDomains />
      )}

      {domains && rows && (
        <div className="flex w-full flex-col gap-4 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
          <Table rows={rows} columns={columns} />
          <PaginationStates
            page={page}
            perPage={perPage}
            onChangePage={(pages) => setPage(pages)}
            onChangePerPage={(perPages) => setPerPage(perPages)}
            limitPages={domains.meta.countPages}
          />
        </div>
      )}
    </LayoutContainer>
  )
}
