import type {
  ListLeadsWithKanbanGroupedByTags2xx,
  ListLeadsWithKanbanGroupedByTags2xxDataItemLeadsItem,
} from '@clickmax/crm-sdk'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import { leadsControllersActions, leadsControllersStore } from '@/store/ducks/leads-controllers'

interface ContainerProps {
  id: string
  title: string
  children: React.ReactNode
  onAddItem: () => void
  color: string
  countItems: number
  items: any[]
  data: KanbanContainer[]
}

interface KanbanLead extends ListLeadsWithKanbanGroupedByTags2xxDataItemLeadsItem {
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

export default function Container({
  id,
  title,
  children,
  onAddItem,
  data,
  color,
  countItems,
  items,
}: ContainerProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Body.Kanban', { returnObjects: true })

  const [masterCheckbox, setMasterCheckbox] = useState<boolean>(false)

  const { selectedKanbanContainersId } = useSnapshot(leadsControllersStore)

  const [listKanban, setListKanban] = useState<KanbanContainer[]>([])

  useEffect(() => {
    if (data) {
      setListKanban(data)
    }
  }, [data])

  const { attributes, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    data: {
      type: 'container',
    },
  })

  useEffect(() => {
    setMasterCheckbox(
      selectedKanbanContainersId.find((item) => item.containerId === id)?.status || false,
    )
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
        'flex h-full w-full min-w-[302px] max-w-[302px] flex-col rounded-xl py-6 pr-6',
        isDragging && 'opacity-50',
      )}
    >
      <div className="flex items-center justify-between gap-2 pr-4 pb-6">
        <div className="flex w-full items-center gap-2">
          <div
            className="flex w-max max-w-[201px] items-center rounded-[32px] px-[20px] py-[8px]"
            style={{ backgroundColor: `#${color || 'fff'}` }}
          >
            <p className="-tracking-[0.56px] max-w-[141px] truncate font-semibold text-sm text-white leading-[150%]">
              {title.toUpperCase()}
            </p>
          </div>
          <span className="flex h-[22px] items-center rounded-md border border-gray-300 bg-white px-[6px] py-[2px] text-center text-gray-700 text-xs">
            {countItems || 0}
          </span>
        </div>
        <div>
          <Checkbox
            containerClass="gap-0"
            checked={masterCheckbox}
            onCheckedChange={() => {
              if (selectedKanbanContainersId.find((item) => item.containerId === id)) {
                leadsControllersActions.clearContainer(items)
                leadsControllersActions.checkKanbanController(
                  listKanban as unknown as ListLeadsWithKanbanGroupedByTags2xx,
                )

                return
              }
              if (!masterCheckbox) {
                leadsControllersActions.setAllKanban(listKanban, id)
              }
            }}
          />
        </div>
      </div>
      {children}
      <button
        type="button"
        className={cn(
          'flex h-12 w-full items-center gap-3 rounded-2xl border border-gray-200 px-4',
          {
            'mt-4': countItems > 0,
          },
        )}
        onClick={onAddItem}
      >
        <Icons.Plus2 stroke="#7A8696" className="h-6 w-6" viewBox="0 0 24 24" />
        <span className="-tracking-[0.28px] font-semibold text-gray-500 text-sm leading-[140%]">
          {t.addContact}
        </span>
      </button>
    </div>
  )
}
