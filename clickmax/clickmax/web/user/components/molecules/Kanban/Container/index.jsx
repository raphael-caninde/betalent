'use client'

import React, { useEffect, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Checkbox, Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { leadsControllersActions } from '@/store/ducks/leadsControllers'

export default function Container ({ id, title, children, onAddItem, color, countItems, items }) {
  const t = useTranslations('Leads.Body.Kanban')

  const [masterCheckbox, setMasterCheckbox] = useState(false)

  const {
    leadsControllers: { selectedKanbanContainersId },
    leads: { listKanban }
  } = useSnapshot(globalStore)

  const {
    attributes,
    setNodeRef,
    // listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: {
      type: 'container',
    },
  })

  useEffect(() => {
    setMasterCheckbox(selectedKanbanContainersId.find(item => item.containerId === id)?.status || false)
  }, [selectedKanbanContainersId])

  return (
    <div
      {...attributes}
      ref={setNodeRef}
      style={{
        transition,
        transform: CSS.Translate.toString(transform),
      }}
      className={cn(
        'w-full h-full min-w-[302px] max-w-[302px] py-6 pr-6 rounded-xl flex flex-col',
        isDragging && 'opacity-50',
      )}
    >
      <div className='flex pb-6 pr-4 gap-2 justify-between items-center'>
        <div className='flex w-full gap-2 items-center'>
          <div className="w-max max-w-[201px] py-[8px] px-[20px] flex items-center rounded-[32px]" style={{ backgroundColor: `#${color || 'fff'}` }}>
            <p className="max-w-[141px] truncate text-sm font-semibold leading-[150%] -tracking-[0.56px] text-white">
              {title.toUpperCase()}
            </p>
          </div>
          <span className='flex text-gray-700 text-xs h-[22px] items-center text-center px-[6px] py-[2px] border border-gray-300 bg-white rounded-md'>
            {countItems || 0}
          </span>
        </div>
        <div>
          <Checkbox
            containerClass='gap-0'
            checked={masterCheckbox}
            onCheckedChange={() => {
              if (selectedKanbanContainersId.find(item => item.containerId === id)) {
                leadsControllersActions.clearContainer(items, id)
                leadsControllersActions.checkKanbanController(listKanban)

                return
              }
              if (!masterCheckbox) {
                leadsControllersActions.setAllKanban(listKanban, id)
              }
            }}
          />
        </div>
        {/* <button
          className="border p-2 text-xs rounded-xl shadow-lg hover:shadow-xl"
          {...listeners}
        >
          Drag Handle
        </button> */}
      </div>
        {children}
        <button className={cn('flex w-full px-4 h-12 rounded-2xl border border-gray-200 items-center gap-3', {
          'mt-4': countItems > 0,
        })} onClick={onAddItem}>
          <Icons.Plus2 stroke='#7A8696' className='w-6 h-6' viewBox="0 0 24 24" />
          <span className='text-sm text-gray-500 leading-[140%] font-semibold -tracking-[0.28px]'>{t('addContact')}</span>
        </button>
    </div>
  )
}
