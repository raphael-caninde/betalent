import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format } from 'date-fns'
import { useEffect, useMemo } from 'react'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import Icons from '@/components/atoms/icons'
import { useListLeadsWithKanbanGroupedByTagsMutation } from '@/services/crm/use-crm-mutation'
import { useGetFirstKanbanSettingsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { leadsControllersActions, leadsControllersStore } from '@/store/ducks/leads-controllers'
import { leadsFiltersStore } from '@/store/ducks/leads-filters'

interface ItemProps {
  id: string | number
  data?: {
    createdAt?: string
    name?: string
    email?: string
    telephone?: string
    projectId?: string
    projectName?: string
    kanbanId?: string
    emailStatus?: string
    id?: string
  }
  fieldsToShow?: string[]
  isOverlay?: boolean
  containerId?: string
}

export default function Item({ id, data, fieldsToShow, isOverlay, containerId }: ItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    data: {
      type: 'item',
    },
  })

  const { filters } = useSnapshot(leadsFiltersStore)
  const { data: showFirstKanbanSettings } = useGetFirstKanbanSettingsQuery()

  const { mutateAsync: listLeadsWithKanbanGroupedByTags, data: listKanban } =
    useListLeadsWithKanbanGroupedByTagsMutation()

  useEffect(() => {
    listLeadsWithKanbanGroupedByTags({
      page: filters.kanbanPage,
      perPage: filters.kanbanPerPage,
      tagIds: showFirstKanbanSettings?.tags?.map((tag) => tag.id) || [],
      emptyEmail: true,
      emptyTelephone: true,
    })
  }, [filters.kanbanPage, filters.kanbanPerPage, showFirstKanbanSettings?.tags])

  const formattedDate = useMemo(() => {
    return data?.createdAt ? format(data.createdAt, 'dd/MM/yyyy') : ''
  }, [data?.createdAt])

  const { selectedKanbanLeadsId } = useSnapshot(leadsControllersStore)

  const fields = fieldsToShow || ['name', 'email']

  const fieldOrder = ['name', 'email', 'telephone', 'createdAt']

  const leadData = {
    name: (
      <p
        key="name"
        className="-tracking-[0.28px] flex max-h-6 cursor-pointer font-semibold text-black-base text-sm leading-6"
      >
        {data?.name || ''}
      </p>
    ),
    email: (
      <p
        key="email"
        className="flex max-h-6 cursor-pointer font-normal text-gray-500 text-sm leading-6"
      >
        {data?.email || ''}
      </p>
    ),
    telephone: (
      <p
        key="telephone"
        className="flex max-h-6 cursor-pointer font-normal text-gray-500 text-sm leading-6"
      >
        {data?.telephone || ''}
      </p>
    ),
    createdAt: (
      <p
        key="createdAt"
        className="flex max-h-6 cursor-pointer font-normal text-gray-500 text-sm leading-6"
      >
        {formattedDate}
      </p>
    ),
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
        'group flex min-h-[50px] min-w-[280px] max-w-[280px] cursor-pointer flex-col gap-4 overflow-ellipsis rounded-2xl border border-gray-300 bg-white p-4 shadow-md hover:border-[#D6E1FF] hover:border-[3px] hover:bg-[#F8F9FA] hover:p-[14px]',
        isDragging && 'border-[#D6E1FF] border-[3px] bg-[#F8F9FA] p-[14px] opacity-50',
        isOverlay && 'border-[#D6E1FF] border-[3px] bg-[#F8F9FA] p-[14px]',
      )}
      {...listeners}
    >
      {fieldOrder
        .filter((field) => fields.includes(field) && leadData[field as keyof typeof leadData])
        .map((field, id) => {
          return (
            <div key={field} className="flex justify-between">
              {leadData[field as keyof typeof leadData]}
              {id === 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="hidden h-6 w-6 group-hover:flex"
                    // onClick={() => navigate({ to: `/${orgSlug}/leads/${data.id}` })} @TODO: corrigir caso retorne o kanban, ou deletar
                  >
                    <Icons.DotsGroup />
                  </button>
                  <div
                    className={cn(
                      'hidden group-hover:flex',
                      selectedKanbanLeadsId.some(
                        (item) => item.kanbanId === data?.kanbanId && item.id === data?.id,
                      ) && 'flex',
                    )}
                  >
                    <Checkbox
                      containerClass="gap-0"
                      checked={selectedKanbanLeadsId.some(
                        (item) => item.kanbanId === data?.kanbanId && item.id === data?.id,
                      )}
                      onCheckedChange={(v) => {
                        if (!v && containerId) {
                          leadsControllersActions.removeKanban(
                            { kanbanId: data?.kanbanId, id: data?.id },
                            containerId,
                          )
                          leadsControllersActions.checkKanbanController(listKanban)
                          return
                        }
                        if (data?.kanbanId && data?.id && containerId) {
                          leadsControllersActions.setKanban(
                            { kanbanId: data.kanbanId, id: data.id },
                            { containerId, status: false },
                          )
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
    </div>
  )
}
