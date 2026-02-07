import { Button } from '@clickmax/ui'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import TablePrimitive from '@/components/molecules/table'
import { openCreateTagsDrawer } from '@/store/drawers/open-drawers'

export interface RowOption {
  icon: ReactNode
  payload?: { disabled?: boolean }
  onClick?: () => void
  link?: string
  external?: boolean
  blank?: boolean
  name?: string
}

interface TableProps {
  rows: { item: JSX.Element }[][] | undefined
  options?: RowOption[][]
}

export default function Table({ rows, options }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Tags.Body', { returnObjects: true })

  const columns = [
    {
      label: t.Table.name,
      column: t.Table.name,
      visible: true,
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      label: t.Table.name,
      column: t.Table.color,
      visible: true,
      className: 'w-[220px] min-w-[220px] sm:rounded-l-[4px] pl-8',
    },
    {
      label: t.Table.name,
      column: t.Table.createdAt,
      visible: true,
      className: 'w-[220px] min-w-[220px]',
    },
  ]

  return (
    <div>
      {rows && rows.length > 0 ? (
        <TablePrimitive columns={columns} rows={rows} options={options} />
      ) : (
        <div className="flex w-full flex-col items-center justify-center border-gray-200 border-t bg-white px-3 pt-[60px] pb-[160px] text-center">
          <div className="item-center flex justify-center rounded-xl border border-gray-200 p-3">
            <Icons.Tags height={24} width={24} />
          </div>
          <div className="mt-4 mb-10 flex max-w-[292px] flex-col gap-6 text-center">
            <p className="-tracking-[0.36px] font-semibold text-black-base text-lg leading-[120%]">
              {t.emptyTag}
            </p>
            <p className="-tracking-[0.7px] font-medium text-gray-500 text-sm leading-[120%]">
              {t.emptyTagDescription}
            </p>
          </div>
          <Button
            variant="outlined"
            size="large"
            className="min-w-[289px]"
            onClick={() => openCreateTagsDrawer({})}
          >
            {t.createNewTags}
          </Button>
        </div>
      )}
    </div>
  )
}
