'use client'

import React, { useState, useEffect } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { Kanban } from '@/components/molecules'
import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import { cloneDeep } from 'lodash'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { tagsActions } from '@/store/ducks/tags'
import { leadsFiltersActions } from '@/store/ducks/leadsFilters'
import { leadsActions } from '@/store/ducks/leads'
import { leadsControllersActions } from '@/store/ducks/leadsControllers'

export default function KanbanView ({ data }) {
  const t = useTranslations('Leads.Body.Kanban')

  const newData = cloneDeep(data)

  useEffect(() => {
    const refreshData = cloneDeep(data)
    setContainers(refreshData)
  }, [data])

  const [containers, setContainers] = useState(newData)
  const [activeId, setActiveId] = useState(null)
  const [initialItem, setInitialItem] = useState(null)
  const [initialContainer, setInitialContainer] = useState(null)

  const {
    leadsFilters: { filters: { kanbanColumns, kanbanPage } },
    leads: { listKanban },
  } = useSnapshot(globalStore)

  function findValueOfItems (id, type) {
    if (type === 'container') {
      return containers.find(item => item.kanbanId === id)
    }
    if (type === 'item') {
      return containers.find(container =>
        container.leads.find(item => item.kanbanId === id),
      )
    }
  }

  const findItemData = (id) => {
    const container = findValueOfItems(id, 'item')
    if (!container) return ''
    const item = container.leads.find(item => item.kanbanId === id)
    if (!item) return ''
    return item
  }

  const findContainerData = (id) => {
    return containers.find(container => container.leads.some(item => item.kanbanId === id)) || null
  }

  const updateContainerCounts = (newContainers) => {
    return newContainers.map(container => ({
      ...container,
      totalLeads: container.leads.length,
    }))
  }

  const revertItemToOriginalContainer = (originalContainerId, currentContainerId, removedItem, activeitemIndex) => {
    const updatedContainers = [...containers]

    const currentContainer = updatedContainers.find(container => container.kanbanId === currentContainerId)
    if (currentContainer) {
      currentContainer.leads = currentContainer.leads.filter(item => item.kanbanId !== removedItem.kanbanId)
    }

    const originalContainer = updatedContainers.find(container => container.kanbanId === originalContainerId)
    if (originalContainer) {
      originalContainer.leads.splice(activeitemIndex, 0, removedItem)
    }

    setContainers(updateContainerCounts(updatedContainers))
    leadsActions.replaceDataKanban(updateContainerCounts(updatedContainers))
  }

  const applyTagToContainer = async (finalItem, overContainer, activeItem, activeContainer) => {
    const removedItem = findItemData(finalItem.id)
    const hasMatchingItem = overContainer.leads.filter(lead => lead.id === removedItem.id)

    const activeitemIndex = activeContainer?.leads?.findIndex(
      item => item.kanbanId === activeItem.id,
    )

    const activerTagId = activeContainer.tagId
    const overTagId = overContainer.tagId

    const applyTagsToLeadBody = {
      tagIds: [overContainer.tagId]
    }
    const removeTagFromLeadsBody = {
      leadIds: [removedItem.id]
    }

    if (removedItem.id && applyTagsToLeadBody.tagIds.length > 0 && activerTagId && removeTagFromLeadsBody.leadIds.length > 0) {
      const { error: errorApplyTag } = await tagsActions.applyTagToLeads({ leadId: removedItem.id, applyTagsToLeadBody })

      const { error: errorRemoveTag } = await tagsActions.removeTagFromLeads({ tagId: activerTagId, removeTagFromLeadsBody })

      if (errorApplyTag) {
        revertItemToOriginalContainer(activeContainer.kanbanId, overContainer.kanbanId, removedItem, activeitemIndex)

        tagsActions.removeTagFromLeads({ tagId: overTagId, removeTagFromLeadsBody })

        globalActions.toast.open({
          type: 'error',
          description: t('errorApplyTag'),
        })
        return
      }

      if (errorRemoveTag) {
        revertItemToOriginalContainer(activeContainer.kanbanId, overContainer.kanbanId, removedItem, activeitemIndex)
        globalActions.toast.open({
          type: 'error',
          description: t('errorRemoveTag'),
        })
        return
      }

      if (hasMatchingItem && hasMatchingItem.length > 1) {
        const overContainerIndex = containers.findIndex(
          container => container.kanbanId === overContainer.kanbanId,
        )
        const newItems = [...containers]
        const duplicateIndex = newItems[overContainerIndex].leads.findIndex(lead => lead.id === removedItem.id)

        newItems[overContainerIndex].leads.splice(duplicateIndex, 1)

        leadsActions.replaceDataKanban(newItems)

        globalActions.toast.open({
          type: 'success',
          title: t('hasMatchingTitle'),
          description: t('hasMatchingItem'),
        })
      }

      leadsControllersActions.checkKanbanController(listKanban)
    }
  }

  // DND Handlers
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
        delay: 150,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  function handleDragStart (event) {
    const { active } = event
    const { id } = active

    setActiveId(id)
    setInitialItem(active)
  }

  const handleDragMove = (event) => {
    const { active, over } = event

    // Handle Items Sorting
    if (
      active &&
      over &&
      active.id.toString().includes('item') &&
      over?.id.toString().includes('item') &&
      active.id !== over.id
    ) {
      const activeContainer = findValueOfItems(active.id, 'item')
      const overContainer = findValueOfItems(over.id, 'item')

      if (!activeContainer || !overContainer) return

      const activeContainerIndex = containers.findIndex(
        container => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        container => container.kanbanId === overContainer.kanbanId,
      )

      const activeitemIndex = activeContainer?.leads?.findIndex(
        item => item.kanbanId === active.id,
      )
      const overitemIndex = overContainer.leads.findIndex(
        item => item.kanbanId === over.id,
      )
      if (activeContainerIndex === overContainerIndex) {
        const newItems = [...containers]
        newItems[activeContainerIndex].leads = arrayMove(
          newItems[activeContainerIndex].leads,
          activeitemIndex,
          overitemIndex,
        )
        leadsActions.replaceDataKanban(newItems)
      } else {
        const newItems = [...containers]
        const [removeditem] = newItems[activeContainerIndex].leads.splice(
          activeitemIndex,
          1,
        )
        newItems[overContainerIndex].leads.splice(
          overitemIndex,
          0,
          removeditem,
        )

        leadsActions.replaceDataKanban(updateContainerCounts(newItems))
      }
    }

    // Handling Item Drop Into a Container
    if (
      active &&
      over &&
      active.id.toString().includes('item') &&
      over?.id.toString().includes('container') &&
      active.id !== over.id
    ) {
      const activeContainer = findValueOfItems(active.id, 'item')
      const overContainer = findValueOfItems(over.id, 'container')

      if (!activeContainer || !overContainer) return

      const activeContainerIndex = containers.findIndex(
        container => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        container => container.kanbanId === overContainer.kanbanId,
      )

      const activeitemIndex = activeContainer.leads.findIndex(
        item => item.kanbanId === active.id,
      )

      const newItems = [...containers]
      const [removeditem] = newItems[activeContainerIndex].leads.splice(
        activeitemIndex,
        1,
      )
      newItems[overContainerIndex].leads.push(removeditem)

      leadsActions.replaceDataKanban(updateContainerCounts(newItems))
    }
  }

  function handleDragEnd (event) {
    const { active, over } = event

    const finalContainer = findContainerData(over.id)

    applyTagToContainer(over, finalContainer, initialItem, initialContainer)

    // Handling Container Sorting
    if (
      active &&
      over &&
      active.id.toString().includes('container') &&
      over?.id.toString().includes('container') &&
      active.id !== over.id
    ) {
      const activeContainerIndex = containers.findIndex(
        container => container.kanbanId === active.id,
      )
      const overContainerIndex = containers.findIndex(
        container => container.kanbanId === over.id,
      )
      // Swap the active and over container
      let newItems = [...containers]
      newItems = arrayMove(newItems, activeContainerIndex, overContainerIndex)

      leadsActions.replaceDataKanban(newItems)
    }

    // Handling item Sorting
    if (
      active &&
      over &&
      active.id.toString().includes('item') &&
      over?.id.toString().includes('item') &&
      active.id !== over.id
    ) {
      const activeContainer = findValueOfItems(active.id, 'item')
      const overContainer = findValueOfItems(over.id, 'item')

      if (!activeContainer || !overContainer) return

      const activeContainerIndex = containers.findIndex(
        container => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        container => container.kanbanId === overContainer.kanbanId,
      )
      const activeItemIndex = activeContainer.leads.findIndex(
        item => item.kanbanId === active.id,
      )
      const overitemIndex = overContainer.leads.findIndex(
        item => item.kanbanId === over.id,
      )

      if (activeContainerIndex === overContainerIndex) {
        const newItems = [...containers]
        newItems[activeContainerIndex].leads = arrayMove(
          newItems[activeContainerIndex].leads,
          activeItemIndex,
          overitemIndex,
        )
        leadsActions.replaceDataKanban(newItems)
      } else {
        const newItems = [...containers]
        const [removedItem] = newItems[activeContainerIndex].leads.splice(
          activeItemIndex,
          1,
        )

        newItems[overContainerIndex].leads.splice(
          overitemIndex,
          0,
          removedItem,
        )

        leadsActions.replaceDataKanban(updateContainerCounts(newItems))
      }
    }
    if (
      active &&
      over &&
      active.id.toString().includes('item') &&
      over?.id.toString().includes('container') &&
      active.id !== over.id
    ) {
      const activeContainer = findValueOfItems(active.id, 'item')
      const overContainer = findValueOfItems(over.id, 'container')

      if (!activeContainer || !overContainer) return

      const activeContainerIndex = containers.findIndex(
        container => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        container => container.kanbanId === overContainer.kanbanId,
      )
      const activeItemIndex = activeContainer?.items?.findIndex(
        item => item.kanbanId === active.id,
      )

      const newItems = [...containers]
      const [removedItem] = newItems[activeContainerIndex].leads.splice(
        activeItemIndex,
        1,
      )
      newItems[overContainerIndex].leads.push(removedItem)

      leadsActions.replaceDataKanban(newItems)
    }

    setActiveId(null)
    setInitialItem(null)
    setInitialContainer(null)
  }

  return (
    <div className='pr-6 bg-white pb-5'>
      <div className='flex w-full min-h-[600px] pl-6 gap-6 overflow-y-auto relative pb-10'>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={containers.map(item => item.kanbanId)}>
            {containers.map(container => (
              <Kanban.Container
                id={container.kanbanId}
                key={container.kanbanId}
                title={container.tagName}
                color={container.tagColor}
                countItems={container.totalLeads}
                items={container.leads}
                onAddItem={() => {
                  modalActions.open({ id: Drawers.CREATE_CONTACT, info: { id: container.tagId, color: container.tagColor, value: container.tagName } })
                }}
              >
                <SortableContext items={container.leads.map(item => item.kanbanId)}>
                  <div className="flex items-start flex-col gap-y-4"
                    onMouseDown={() => {
                      setInitialContainer(container)
                    }}
                  >
                    {container.leads.map(item => (
                      <Kanban.Item
                        key={item.kanbanId}
                        data={item}
                        id={item.kanbanId}
                        containerId={container.kanbanId}
                        fieldsToShow={kanbanColumns}
                      />
                    ))}
                  </div>
                </SortableContext>
              </Kanban.Container>
            ))}
          </SortableContext>
          <DragOverlay adjustScale={false}>
            {/* Drag Overlay For item Item */}
            {activeId && activeId.toString().includes('item') && (
              <Kanban.Item id={activeId} data={findItemData(activeId)} isOverlay fieldsToShow={kanbanColumns} />
            )}
            {/* Drag Overlay For Container
            {activeId && activeId.toString().includes('container') && (
              <Kanban.Container id={activeId} title={findContainerTitle(activeId)}>
                {findContainerItems(activeId).map(i => (
                  <Kanban.Item key={i.id} title={i.name} data={i} id={i.id} />
                ))}
              </Kanban.Container>
            )} */}
          </DragOverlay>
        </DndContext>
        <button
          onClick={() => modalActions.open({ id: Drawers.CREATE_TAGS, info: { kanban: true } })}
          className='flex w-full min-w-[284px] max-w-[284px] px-4 h-12 rounded-2xl border border-gray-200 items-center gap-3 bg-[#F8F9FA] self-stretch my-6'
        >
          <Icons.Plus2 className='w-6 h-6' stroke='#7A8696' viewBox='0 0 24 24' />
          <span className='text-sm text-gray-500 leading-[140%] font-semibold -tracking-[0.28px]'>{t('createTag')}</span>
        </button>
      </div>
      <button
        className='w-full flex justify-center items-center gap-2 py-3 mt-4'
        onClick={() => {
          leadsFiltersActions.setPagination('kanbanPage', kanbanPage + 1)
        }}
      >
        <p className='text-sm text-gray-400 font-medium'>
          {t('loadData')}
        </p>
        <Icons.ChevronDown className='w-2 h-2' stroke='#b7c2d2 '/>
      </button>
    </div>
  )
}
