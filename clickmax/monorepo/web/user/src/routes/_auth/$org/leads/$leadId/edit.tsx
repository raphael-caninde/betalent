import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { LeadEdit } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useGetLeadByIdQuery } from '@/services/crm/use-crm-query'

export const Route = createFileRoute('/_auth/$org/leads/$leadId/edit')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('LeadEdit.Header', { returnObjects: true })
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
    {
      label: t.titleEdit,
      link: `/${orgSlug}/leads/${leadId}/edit`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={t.titleEdit}>
      <LeadEdit.Body mode="edit" />
    </LayoutContainer>
  )
}
