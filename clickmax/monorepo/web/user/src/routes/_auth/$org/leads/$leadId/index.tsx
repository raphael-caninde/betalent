import * as Avatar from '@radix-ui/react-avatar'
import { createFileRoute } from '@tanstack/react-router'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { LeadHistory } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'
import { getInitialsName } from '@/utils/get-initials-name'

export const Route = createFileRoute('/_auth/$org/leads/$leadId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Leads.Header', { returnObjects: true })
  const t2 = translations('LeadHistory.Body', { returnObjects: true })

  const { orgSlug, leadId } = useRouterHook()

  const { data: leadData } = useGetLeadByIdQuery(leadId)

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: t.breadcrumb,
      link: `/${orgSlug}/leads`,
    },
    {
      label: leadData?.name,
      link: `/${orgSlug}/leads/${leadId}`,
    },
  ]

  const timeCreated = leadData?.createdAt
    ? formatDistanceToNow(parseISO(leadData?.createdAt || ''), {
        addSuffix: true,
        locale: i18n.language === 'pt-BR' || i18n.language === 'pt' ? ptBR : enUS,
      })
    : ''

  return (
    <LayoutContainer
      breadcrumb={breadcrumb}
      title={
        <div className="flex items-center gap-4">
          <Avatar.Root className="inline-flex size-[88px] select-none items-center justify-center overflow-hidden rounded-full bg-blackA1 align-middle shadow-avatar">
            <Avatar.Image
              className="size-full rounded-[inherit] object-cover"
              src={leadData?.name || ''}
              alt={leadData?.name}
            />
            <Avatar.Fallback
              className="flex size-full items-center justify-center border border-[#E8E8EC] bg-[#F0F0F3] font-plus-jakarta-sans font-semibold text-[#1C2024] text-[22px] shadow-avatar"
              delayMs={600}
            >
              {getInitialsName(leadData?.name || '')}
            </Avatar.Fallback>
          </Avatar.Root>

          <div className="flex flex-col gap-1">
            <h2 className="font-bold font-plus-jakarta-sans text-[40px] text-neutral-900 leading-[48px]">
              {leadData?.name}
            </h2>

            <div className="flex flex-wrap gap-4">
              <p className="font-inter font-normal text-[#828282] text-base leading-[22.4px]">
                {leadData?.email}
              </p>

              {(leadData?.address?.city || leadData?.address?.state) && (
                <>
                  <hr className="h-[22px] w-[1px] bg-[#00000014]" />

                  <p className="font-inter font-normal text-[#828282] text-base leading-[22.4px]">
                    {leadData?.address?.city || t2?.empty}, {leadData?.address?.state || t2?.empty}
                  </p>
                </>
              )}

              <hr className="h-[22px] w-[1px] bg-[#00000014]" />

              <p className="font-inter font-normal text-[#828282] text-base leading-[22.4px]">
                {t.created} {timeCreated}
              </p>
            </div>
          </div>
        </div>
      }
    >
      <LeadHistory.Body />
    </LayoutContainer>
  )
}
