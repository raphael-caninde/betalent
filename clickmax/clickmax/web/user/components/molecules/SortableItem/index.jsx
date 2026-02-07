'use client'

import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

const SortableItem = ({ id, indexModule, children, className, styleIconDrag }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn('flex flex-col bg-white border border-gray-300 rounded-lg shadow-sm my-2 cursor-grab', className)}
    >
      <div className={cn('flex justify-between items-start p-3 bg-white cursor-pointer rounded-lg', className)}>
        <button
          {...attributes}
          {...listeners}
          className={cn('text-gray-600 hover:text-gray-800', styleIconDrag || 'pt-[24px]')}
        >
          <Icons.OrderSelection />
        </button>
        {children}
      </div>
    </li>
  )
}

export default SortableItem
