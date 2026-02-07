import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { RowItem, RowOption } from '@/components/molecules/table'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import { pageFiltersActions } from '@/store/ducks/page-filters'

type TableProps = {
  rows:
    | {
        item: JSX.Element
      }[][]
    | undefined
  options?: RowOption[][] | undefined
}

export default function Table({ rows, options }: TableProps) {
  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()
  const { t: translations } = useTranslation()
  const t = translations('SettingsEmail.Body', { returnObjects: true })

  useEffect(() => {
    pageFiltersActions.reset()
    pageFiltersActions.setPagination(1)
  }, [])

  const columns = [
    {
      column: <p className="text-center">{t.Table.email}</p>,
    },
    {
      column: <p className="text-center">{t.Table.name}</p>,
    },
    {
      column: <p className="text-center">{t.Table.status}</p>,
    },
    {
      column: <></>,
      className: 'max-w-[60px] min-w-[60px]',
    },
  ]

  return (
    <div className="mt-4 w-full">
      <div className="flex w-full items-center justify-between rounded-lg border-gray-200 border-b bg-white px-4 py-5">
        <p className="flex items-center font-semibold text-black-base text-lg leading-none">
          {t.Table.title}
        </p>
        <Button
          variant="outlined"
          className="flex items-center justify-center px-6"
          onClick={() =>
            navigate({ to: `/${orgSlug}/creator/messages/create/email/settings/register` })
          }
        >
          {t.addNewEmail}
        </Button>
      </div>
      <TablePrimitive columns={columns} rows={rows as RowItem[][]} options={options} />
    </div>
  )
}
