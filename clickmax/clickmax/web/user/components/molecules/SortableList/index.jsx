'use client'

import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable'

function SortableList ({ items, setItems, children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 2,
      },
    })
  )

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (active.id !== over.id) {
      const oldIndex = items && items.length > 0 ? items.findIndex(item => item.id === active.id) : null
      const newIndex = items && items.length > 0 ? items.findIndex(item => item.id === over.id) : null

      if (oldIndex !== null && newIndex !== null) {
        const newValues = arrayMove(items, oldIndex, newIndex)
        setItems(newValues)
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items && items.length > 0 ? items.map(item => item.id) : []}
        strategy={verticalListSortingStrategy}
      >
        {children}
      </SortableContext>
    </DndContext>
  )
}

export default SortableList
