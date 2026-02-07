import { Button, Icons } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'

interface TableProps {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows, rowLinks }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('ListDetails.Body', { returnObjects: true })

  const { listId } = useRouterHook()

  const columns = [
    {
      column: <div className="flex cursor-pointer">{t.Table.leads}</div>,
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: t.Table.telephone,
      className: 'w-[180px] min-w-[180px] sm:rounded-l-[4px] pl-8',
    },
    {
      column: <div className="flex cursor-pointer">{t.Table.date}</div>,
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: <div className="flex cursor-pointer">{t.Table.project}</div>,
      className: 'w-[300px] min-w-[300px]',
    },
    {
      column: t.Table.engagement,
      className: 'w-[280px] min-w-[280px]',
    },
  ]

  return (
    <div className="flex flex-col gap-6 pt-6">
      <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />

      {rows && rows.length < 1 && (
        <div className="flex w-full flex-col items-center justify-center border-gray-200 border-t bg-white px-3 pt-[60px] pb-[160px] text-center">
          <div className="item-center flex justify-center rounded-xl border border-gray-200 p-3">
            <Icons.Leads width={24} height={24} />
          </div>
          <div className="mt-4 mb-10 flex max-w-[292px] flex-col gap-6 text-center">
            <p className="-tracking-[0.36px] font-semibold text-black-base text-lg leading-[120%]">
              {t.emptyLeads}
            </p>
            <p className="-tracking-[0.7px] font-medium text-gray-500 text-sm leading-[120%]">
              {t.emptyLeadsDescription}
            </p>
          </div>
          <Button asChild variant="outlined" size="large" className="min-w-[289px]">
            <Link to={`/leads/list/${listId}/edit`}>{t.editList}</Link>
          </Button>
        </div>
      )}
    </div>
  )
}
