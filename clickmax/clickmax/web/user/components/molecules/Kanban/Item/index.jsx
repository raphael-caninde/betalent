'use client'

import React, { useMemo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/utils/classnames'
import { useFormatter } from 'next-intl'
import { Checkbox, Icons } from '@/components/atoms'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { leadsControllersActions } from '@/store/ducks/leadsControllers'

export default function Item ({ id, data, fieldsToShow, isOverlay, containerId }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: {
      type: 'item',
    },
  })

  const formatter = useFormatter()

  const formattedDate = useMemo(() => {
    return data?.createdAt
      ? formatter.dateTime(new Date(data.createdAt), {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      : ''
  }, [data?.createdAt, formatter])

  const {
    leadsControllers: { selectedKanbanLeadsId },
    leads: { listKanban }
  } = useSnapshot(globalStore)

  const fields = fieldsToShow || ['name', 'email']

  const fieldOrder = ['name', 'email', 'telephone', 'createdAt']

  const leadData = {
    name: <p key="name" className="flex max-h-6 text-black-base text-sm font-semibold -tracking-[0.28px] leading-6 cursor-pointer">{data?.name || ''}</p>,
    email: <p key="email" className="flex max-h-6 text-gray-500 text-sm font-normal leading-6 cursor-pointer">{data?.email || ''}</p>,
    telephone: <p key="telephone" className="flex max-h-6 text-gray-500 text-sm font-normal leading-6 cursor-pointer">{data?.telephone || ''}</p>,
    createdAt: <p key="createdAt" className="flex max-h-6 text-gray-500 text-sm font-normal leading-6 cursor-pointer">{formattedDate}</p>,
  }

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      style={{
        transition,
        transform: CSS.Translate.toString(transform),
      }}
      className={cn(
        'flex group flex-col shadow-md min-h-[50px] min-w-[280px] max-w-[280px] overflow-ellipsis border border-gray-300 rounded-2xl p-4 gap-4 bg-white cursor-pointer hover:bg-[#F8F9FA] hover:p-[14px] hover:border-[3px] hover:border-[#D6E1FF]',
        isDragging && 'opacity-50 bg-[#F8F9FA] p-[14px] border-[3px] border-[#D6E1FF]',
        isOverlay && ' bg-[#F8F9FA] p-[14px] border-[3px] border-[#D6E1FF]',
      )}
      {...listeners}
    >
    {fieldOrder
      .filter(field => fields.includes(field) && leadData[field])
      .map((field, id) => {
        return (
          <div key={field} className='flex justify-between'>
            {leadData[field]}
            {id === 0 &&
              <div className='flex gap-2'>
                <button type='button' className='h-6 w-6 hidden group-hover:flex' onClick={() => modalActions.open({ id: Drawers.LEAD_DETAILS, info: data })} >
                  <Icons.DotsGroup />
                </button>
                <div className={cn('hidden group-hover:flex', selectedKanbanLeadsId.some(item => item.kanbanId === data?.kanbanId && item.id === data?.id) && 'flex')}>
                  <Checkbox
                    containerClass='gap-0'
                    checked={selectedKanbanLeadsId.some(item => item.kanbanId === data?.kanbanId && item.id === data?.id)}
                    onCheckedChange={(v) => {
                      if (!v) {
                        leadsControllersActions.removeKanban({ kanbanId: data?.kanbanId, id: data?.id }, containerId)
                        leadsControllersActions.checkKanbanController(listKanban)
                        return
                      }
                      leadsControllersActions.setKanban({ kanbanId: data?.kanbanId, id: data?.id }, { containerId, status: 'indeterminate' })
                    }}
                  />
                </div>
              </div>
            }
          </div>
        )
      })
    }
    </div>
  )
}
