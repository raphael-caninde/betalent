'use client'

import { Table as TablePrimitive } from '@/components/molecules'
import { Icons } from '@/components/atoms'
import { cloakerActions } from '@/store/ducks/cloaker'

export default function Table ({ rows, options }) {
  const columns = [
    {
      column: (
      <div
        className='flex gap-1 cursor-pointer'
        onClick={() => cloakerActions.setOrderTraffics('createdAt')}
      >
        Data
        <Icons.Ordination width={14} height={21} />
      </div>
      )
    },
    {
      column: (
      <div
        className='flex gap-1 cursor-pointer'
        onClick={() => cloakerActions.setOrderTraffics('status')}
      >
        Status
        <Icons.Ordination width={14} height={21} />
      </div>
      )
    },
    {
      column: <div className='flex gap-1 cursor-pointer'
        onClick={() => cloakerActions.setOrderTraffics('reason')}

      >
        Motivo do bloqueio
        <Icons.Ordination width={14} height={21} />
      </div>
    },
    {
      column: <div className='flex gap-1 cursor-pointer'
        onClick={() => cloakerActions.setOrderTraffics('country')}

      >
        País
        <Icons.Ordination width={14} height={21} />
      </div>
    },
    {
      column: (
      <div
        className='flex gap-1 cursor-pointer'
        onClick={() => cloakerActions.setOrderTraffics('userAgent')}

      >
        User Agente
        <Icons.Ordination width={14} height={21} />
      </div>)
    },
  ]

  return (
    <div>
      <TablePrimitive columns={columns} rows={rows} options={options} />

    </div>
  )
}
