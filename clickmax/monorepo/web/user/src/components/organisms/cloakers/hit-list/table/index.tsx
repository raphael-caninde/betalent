import Icons from '@/components/atoms/icons'
import TablePrimitive from '@/components/molecules/table'
import { cloakerFiltersActions } from '@/store/ducks/cloaker-filters'

interface TableProps {
  rows?: { item: JSX.Element }[][]
  options?: []
}

export default function Table({ rows, options }: TableProps) {
  const columns = [
    {
      column: (
        <button
          type="button"
          className="flex cursor-pointer gap-1"
          onClick={() => cloakerFiltersActions.setOrderTraffics('createdAt')}
        >
          Data
          <Icons.Ordination width={14} height={21} />
        </button>
      ),
    },
    {
      column: (
        <button
          type="button"
          className="flex cursor-pointer gap-1"
          onClick={() => cloakerFiltersActions.setOrderTraffics('status')}
        >
          Status
          <Icons.Ordination width={14} height={21} />
        </button>
      ),
    },
    {
      column: (
        <button
          type="button"
          className="flex cursor-pointer gap-1"
          onClick={() => cloakerFiltersActions.setOrderTraffics('reason')}
        >
          Motivo do bloqueio
          <Icons.Ordination width={14} height={21} />
        </button>
      ),
    },
    {
      column: (
        <button
          type="button"
          className="flex cursor-pointer gap-1"
          onClick={() => cloakerFiltersActions.setOrderTraffics('country')}
        >
          País
          <Icons.Ordination width={14} height={21} />
        </button>
      ),
    },
    {
      column: (
        <button
          type="button"
          className="flex cursor-pointer gap-1"
          onClick={() => cloakerFiltersActions.setOrderTraffics('userAgent')}
        >
          User Agente
          <Icons.Ordination width={14} height={21} />
        </button>
      ),
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows || []} options={options} />
    </div>
  )
}
