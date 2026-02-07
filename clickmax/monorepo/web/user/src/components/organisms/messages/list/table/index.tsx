import { useTranslation } from 'react-i18next'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'

type TableProps = {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows, rowLinks }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Messages.Table', { returnObjects: true })

  const { isWhatsapp } = useRouterHook()

  const columns = [
    {
      column: <p className="text-left">{isWhatsapp ? t.messages : t.email}</p>,
      className:
        'min-w-[580px] w-full px-4 border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: <p className="text-left">{t.addressees}</p>,
      className: 'w-[140px] min-w-[140px] px-4',
    },
    {
      column: <p className="text-left">{t.openings}</p>,
      className: 'w-[140px] min-w-[140px] px-4',
    },
    {
      column: <p className="text-left">{t.clicks}</p>,
      className: 'w-[140px] min-w-[140px] px-4',
    },
    {
      column: <p className="text-left">{t.status}</p>,
      className: 'w-[140px] min-w-[140px] px-4',
    },
  ]

  return <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />
}
