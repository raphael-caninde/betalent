import type {
  ListLeadsWithKanbanGroupedByTags2xxDataItem,
  ListLeadsWithKanbanGroupedByTags2xxDataItemLeadsItem,
} from '@clickmax/crm-sdk'
import type { Active, DragMoveEvent, DragStartEvent, UniqueIdentifier } from '@dnd-kit/core'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { v4 } from 'uuid'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Kanban from '@/components/molecules/kanban'
import {
  useApplyTagsToLeadMutation,
  useListLeadsWithKanbanGroupedByTagsMutation,
  useRemoveTagFromLeadsMutation,
} from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'
import { openCreateLeadDrawer, openCreateTagsDrawer } from '@/store/drawers/open-drawers'
import { leadsControllersActions } from '@/store/ducks/leads-controllers'
import { leadsFiltersActions, leadsFiltersStore } from '@/store/ducks/leads-filters'

export interface KanbanLead extends ListLeadsWithKanbanGroupedByTags2xxDataItemLeadsItem {
  kanbanId: string
}

export interface KanbanContainer {
  leads: KanbanLead[]
  tagColor: string
  tagId: string
  tagName: string
  totalLeads: number
  kanbanId: string
}

export default function KanbanView({
  data,
}: {
  data: ListLeadsWithKanbanGroupedByTags2xxDataItem[]
}) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Body.Kanban', { returnObjects: true })

  const [newData, setNewData] = useState<KanbanContainer[]>([])

  useEffect(() => {
    const newData: KanbanContainer[] = data?.map((container) => ({
      ...container,
      kanbanId: `container-${v4()}`,
      leads: container.leads.map((lead) => ({
        ...lead,
        kanbanId: `item-${v4()}`,
      })),
    }))

    setNewData(newData)
  }, [data])

  const [containers, setContainers] = useState<KanbanContainer[]>(newData)
  const [activeId, setActiveId] = useState<number | string | undefined>(undefined)
  const [initialItem, setInitialItem] = useState<Active | null>(null)
  const [initialContainer, setInitialContainer] = useState<KanbanContainer | null>(null)

  const { data: listKanban } = useListLeadsWithKanbanGroupedByTagsMutation()
  const { mutateAsync: applyTagsToLead } = useApplyTagsToLeadMutation()
  const { mutateAsync: removeTagFromLeads } = useRemoveTagFromLeadsMutation()

  useEffect(() => {
    const refreshData = newData
    setContainers(refreshData)
  }, [newData])

  const {
    filters: { kanbanColumns, kanbanPage },
  } = useSnapshot(leadsFiltersStore)

  function findValueOfItems(id: UniqueIdentifier, type: 'container' | 'item') {
    if (type === 'container') {
      return containers.find((item) => item.kanbanId === id)
    }
    if (type === 'item') {
      return containers.find((container) => container.leads.find((item) => item.kanbanId === id))
    }
    return
  }

  const findItemData = (id: string | number) => {
    const container = findValueOfItems(id, 'item')
    if (!container) return
    const item = container.leads.find((item) => item.kanbanId === id)
    if (!item) return
    return item
  }

  const findContainerData = (id: string) => {
    return containers.find((container) => container.leads.some((item) => item.kanbanId === id))
  }

  const updateContainerCounts = (newContainers: KanbanContainer[]) => {
    return newContainers.map((container) => ({
      ...container,
      totalLeads: container.leads.length,
    }))
  }

  const revertItemToOriginalContainer = (
    originalContainerId: string,
    currentContainerId: string,
    removedItem: KanbanLead,
    activeitemIndex: number,
  ) => {
    const updatedContainers = [...containers]

    const currentContainer = updatedContainers.find(
      (container) => container.kanbanId === currentContainerId,
    )
    if (currentContainer) {
      currentContainer.leads = currentContainer.leads.filter(
        (item) => item.kanbanId !== removedItem?.kanbanId,
      )
    }

    const originalContainer = updatedContainers.find(
      (container) => container.kanbanId === originalContainerId,
    )
    if (originalContainer) {
      originalContainer.leads.splice(activeitemIndex, 0, removedItem)
    }

    setContainers(updateContainerCounts(updatedContainers))
    setNewData(updateContainerCounts(updatedContainers))
  }

  const applyTagToContainer = async (
    finalItem: { id: string | number },
    overContainer: KanbanContainer,
    activeItem: Active,
    activeContainer: KanbanContainer,
  ) => {
    const removedItem = findItemData(finalItem.id)
    const hasMatchingItem = overContainer.leads.filter(
      (lead: { id: string }) => lead.id === removedItem?.id,
    )

    const activeitemIndex = activeContainer?.leads?.findIndex(
      (item: { kanbanId: any }) => item.kanbanId === activeItem.id,
    )

    const activerTagId = activeContainer.tagId
    const overTagId = overContainer.tagId

    const applyTagsToLeadBody = {
      tagIds: [overContainer.tagId],
    }
    const removeTagFromLeadsBody = {
      leadIds: [removedItem?.id].filter((id): id is string => id !== undefined),
    }

    if (
      removedItem?.id &&
      applyTagsToLeadBody.tagIds.length > 0 &&
      activerTagId &&
      removeTagFromLeadsBody
    ) {
      await applyTagsToLead(
        {
          leadId: removedItem.id,
          applyTagsToLeadBody,
        },
        {
          onError() {
            revertItemToOriginalContainer(
              activeContainer.kanbanId,
              overContainer.kanbanId,
              removedItem,
              activeitemIndex,
            )

            removeTagFromLeads({
              tagId: overTagId,
              removeTagFromLeadsBody,
            })

            appToast.error({
              title: 'error',
              description: t.errorApplyTag,
            })
          },
        },
      )

      await removeTagFromLeads(
        {
          tagId: activerTagId,
          removeTagFromLeadsBody,
        },
        {
          onError() {
            revertItemToOriginalContainer(
              activeContainer.kanbanId,
              overContainer.kanbanId,
              removedItem,
              activeitemIndex,
            )
            appToast.error({
              title: 'error',
              description: t.errorRemoveTag,
            })
            return
          },
        },
      )

      if (hasMatchingItem && hasMatchingItem.length > 1) {
        const overContainerIndex = containers.findIndex(
          (container) => container.kanbanId === overContainer.kanbanId,
        )
        const newItems = [...containers]
        const duplicateIndex = newItems[overContainerIndex]?.leads.findIndex(
          (lead) => lead.id === removedItem.id,
        )

        if (duplicateIndex !== undefined) {
          newItems[overContainerIndex]?.leads.splice(duplicateIndex, 1)
        }

        setNewData(newItems)

        appToast.success({
          title: t.hasMatchingTitle,
          description: t.hasMatchingItem,
        })
      }

      leadsControllersActions.checkKanbanController(listKanban)
    }
  }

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

  function handleDragStart(event: DragStartEvent) {
    const { active } = event
    const { id } = active

    setActiveId(id)
    setInitialItem(active)
  }

  const handleDragMove = (event: DragMoveEvent) => {
    const { active, over } = event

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
        (container) => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        (container) => container.kanbanId === overContainer.kanbanId,
      )

      const activeitemIndex = activeContainer?.leads?.findIndex(
        (item) => item.kanbanId === active.id,
      )
      const overitemIndex = overContainer.leads.findIndex((item) => item.kanbanId === over.id)
      if (activeContainerIndex === overContainerIndex) {
        const newItems = [...containers]
        const container = newItems[activeContainerIndex]
        if (container?.leads) {
          container.leads = arrayMove(container.leads, activeitemIndex, overitemIndex)
        }

        setNewData(newItems)
      } else {
        const newItems = [...containers]
        const [removeditem] = (newItems[activeContainerIndex]?.leads || []).splice(
          activeitemIndex,
          1,
        )
        if (removeditem) {
          newItems[overContainerIndex]?.leads.splice(overitemIndex, 0, removeditem)
        }

        setNewData(updateContainerCounts(newItems))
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
        (container) => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        (container) => container.kanbanId === overContainer.kanbanId,
      )

      const activeitemIndex = activeContainer.leads.findIndex((item) => item.kanbanId === active.id)

      const newItems = [...containers]
      const [removeditem] = (newItems[activeContainerIndex]?.leads || []).splice(activeitemIndex, 1)
      if (removeditem) {
        newItems[overContainerIndex]?.leads.push(removeditem)
      }

      setNewData(updateContainerCounts(newItems))
    }
  }

  function handleDragEnd(event: { active: any; over: any }) {
    const { active, over } = event

    const finalContainer = findContainerData(over.id)

    if (!finalContainer || !initialItem || !initialContainer) return

    applyTagToContainer(over, finalContainer, initialItem, initialContainer)

    if (
      active &&
      over &&
      active.id.toString().includes('container') &&
      over?.id.toString().includes('container') &&
      active.id !== over.id
    ) {
      const activeContainerIndex = containers.findIndex(
        (container) => container.kanbanId === active.id,
      )
      const overContainerIndex = containers.findIndex((container) => container.kanbanId === over.id)
      let newItems = [...containers]
      newItems = arrayMove(newItems, activeContainerIndex, overContainerIndex)

      setNewData(newItems)
    }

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
        (container) => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        (container) => container.kanbanId === overContainer.kanbanId,
      )
      const activeItemIndex = activeContainer.leads.findIndex((item) => item.kanbanId === active.id)
      const overitemIndex = overContainer.leads.findIndex((item) => item.kanbanId === over.id)

      if (activeContainerIndex === overContainerIndex) {
        const newItems = [...containers]

        const container = newItems[activeContainerIndex]
        if (container?.leads) {
          container.leads = arrayMove(container.leads, activeItemIndex, overitemIndex)
        }

        setNewData(newItems)
      } else {
        const newItems = [...containers]
        const [removedItem] = (newItems[activeContainerIndex]?.leads || []).splice(
          activeItemIndex,
          1,
        )

        newItems[overContainerIndex]?.leads.splice(overitemIndex, 0, removedItem!)

        setNewData(updateContainerCounts(newItems))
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
        (container) => container.kanbanId === activeContainer.kanbanId,
      )
      const overContainerIndex = containers.findIndex(
        (container) => container.kanbanId === overContainer.kanbanId,
      )
      const activeItemIndex = activeContainer?.leads?.findIndex(
        (item: { kanbanId: string }) => item.kanbanId === active.id,
      )

      const newItems = [...containers]
      const [removedItem] = (newItems[activeContainerIndex]?.leads || []).splice(activeItemIndex, 1)

      newItems[overContainerIndex]?.leads.push(removedItem!)

      setNewData(newItems)
    }

    setActiveId(undefined)
    setInitialItem(null)
    setInitialContainer(null)
  }

  return (
    <div className="bg-white pr-6 pb-5">
      <div className="relative flex min-h-[600px] w-full gap-6 overflow-y-auto pb-10 pl-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={containers.map((item) => item.kanbanId)}>
            {containers.map((container) => (
              <Kanban.Container
                id={container.kanbanId}
                key={container.kanbanId}
                title={container.tagName}
                color={container.tagColor}
                countItems={container.totalLeads}
                items={container.leads}
                data={newData}
                onAddItem={() => {
                  openCreateLeadDrawer(container)
                }}
              >
                <SortableContext items={container.leads.map((item) => item.kanbanId)}>
                  <div
                    className="flex flex-col items-start gap-y-4"
                    onClick={() => {
                      setInitialContainer(container)
                    }}
                    onKeyDown={() => {
                      setInitialContainer(container)
                    }}
                  >
                    {container.leads.map((item) => (
                      <Kanban.Item
                        key={item.kanbanId}
                        data={item}
                        id={item.kanbanId}
                        containerId={container.kanbanId}
                        fieldsToShow={[...kanbanColumns]}
                      />
                    ))}
                  </div>
                </SortableContext>
              </Kanban.Container>
            ))}
          </SortableContext>
          <DragOverlay adjustScale={false}>
            {activeId?.toString().includes('item') && (
              <Kanban.Item
                id={activeId}
                data={findItemData(activeId)}
                isOverlay
                fieldsToShow={[...kanbanColumns]}
              />
            )}
          </DragOverlay>
        </DndContext>
        <button
          type="button"
          onClick={() => openCreateTagsDrawer({ kanban: true })}
          className="my-6 flex h-12 w-full min-w-[284px] max-w-[284px] items-center gap-3 self-stretch rounded-2xl border border-gray-200 bg-[#F8F9FA] px-4"
        >
          <Icons.Plus2 className="h-6 w-6" stroke="#7A8696" viewBox="0 0 24 24" />
          <span className="-tracking-[0.28px] font-semibold text-gray-500 text-sm leading-[140%]">
            {t.createTag}
          </span>
        </button>
      </div>
      <button
        type="button"
        className="mt-4 flex w-full items-center justify-center gap-2 py-3"
        onClick={() => {
          leadsFiltersActions.setPagination('kanbanPage', kanbanPage + 1)
        }}
      >
        <p className="font-medium text-gray-400 text-sm">{t.loadData}</p>
        <Icons.ChevronDown className="h-2 w-2" stroke="#b7c2d2 " />
      </button>
    </div>
  )
}
