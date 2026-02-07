import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import LayoutContainer from '@/components/molecules/layout-container'
import { ListEdit } from '@/components/organisms'
import useRouterHook from '@/hook/use-router'
import { useGetListByIdQuery } from '@/services/crm/use-crm-query'

export const Route = createFileRoute('/_auth/$org/leads/lists/$listId/edit')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Lists.EditList', { returnObjects: true })
  const { orgSlug, listId } = useRouterHook()

  const { data: listData } = useGetListByIdQuery(listId)

  const breadcrumb = [
    {
      icon: <IconsAtoms.Notes />,
      label: listData?.name,
      link: `/${orgSlug}/leads/lists/${listId}`,
    },
    {
      label: t.titleEdit,
      link: `/${orgSlug}/leads/lists/${listId}/edit`,
    },
  ]

  return (
    <LayoutContainer breadcrumb={breadcrumb} title={t.titleEdit}>
      <ListEdit.Body mode="edit" />
    </LayoutContainer>
  )
}
