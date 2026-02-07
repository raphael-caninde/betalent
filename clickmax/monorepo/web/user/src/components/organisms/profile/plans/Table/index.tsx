import { useTranslation } from 'react-i18next'
import TablePrimitive, { type RowItem } from '@/components/molecules/table'

type TableProps = {
  rows:
    | {
        item: JSX.Element
      }[][]
    | undefined
}

export default function Table({ rows }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Profile.Plans.Table', { returnObjects: true })

  const columns = [
    { column: t.code },
    { column: t.createdAt },
    { column: t.plan },
    { column: t.value },
    { column: t.method },
    { column: t.status },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows as RowItem[][]} isButton />
    </div>
  )
}
