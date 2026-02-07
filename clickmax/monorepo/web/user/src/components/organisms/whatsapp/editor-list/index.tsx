import {
  closestCenter,
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { restrictToFirstScrollableAncestor, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS as cssDndKit } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { EditorAudio } from '@/components/molecules/editor-audio'
import type { EditorType } from '@/components/molecules/editor-selector'
import { cn } from '@/shared/lib/classnames'
import {
  type MessageItem,
  WhatsAppEditorStore,
  whatsAppEditorActions,
} from '@/store/ducks/whatsApp-editor'
import EditorTextWhatsapp from '../editor-text-whatsapp'

const className = {
  'base-item': 'flex w-full gap-2',
  divider: 'w-full h-px bg-gray-100 my-4',
  'item-text': 'text-sm leading-[120%] -tracking-[0.065px] truncate',
  'delay-block':
    'w-full flex justify-between px-6 items-center h-[86px] border rounded-2xl border-gray-300 bg-[#F9FAFB] focus-within:border-gray-500',
  'upload-block':
    'flex gap-x-4 p-4 items-center w-full border rounded-2xl border-gray-300 bg-[#F9FAFB] focus-within:border-gray-500',
  'sortable-item': 'w-full inline-block list-none cursor-auto',
  'sortable-list': 'flex flex-col list-none',
}

interface ActionButtonsProps {
  handleListeners: SyntheticListenerMap | undefined
  isDragging: boolean
  referId: string
  className?: string
}

const ActionButtons = ({ handleListeners, isDragging, referId, className }: ActionButtonsProps) => {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <button
        type="button"
        {...handleListeners}
        className={cn('cursor-grab', { 'cursor-grabbing': isDragging })}
      >
        <Icons.MovementArrows />
      </button>
      <button type="button" onClick={() => whatsAppEditorActions.duplicate(referId)}>
        <Icons.Duplicate className="stroke-[#494B4F]" width={18} height={18} />
      </button>
      <button type="button" onClick={() => whatsAppEditorActions.remove(referId)}>
        <Icons.Delete className="stroke-[#494B4F]" width={18} height={18} />
      </button>
    </div>
  )
}

interface UploadBlockProps {
  icon: React.ReactNode
  fileName: string
  fileSize: string
  handleListeners: SyntheticListenerMap | undefined
  isDragging: boolean
  referId: string
}

const UploadBlock = ({
  icon,
  fileName,
  fileSize,
  handleListeners,
  isDragging,
  referId,
}: UploadBlockProps) => (
  <>
    <div className={cn(className['base-item'], 'group/item')}>
      <div className={cn(className['upload-block'])}>
        <div className="bg-gray-100 p-6">{icon}</div>
        <div className="flex max-w-[320px] flex-col">
          <span className={cn(className['item-text'])}>{fileName}</span>
          <span className={cn(className['item-text'])}>{fileSize}</span>
        </div>
      </div>
      <ActionButtons
        handleListeners={handleListeners}
        isDragging={isDragging}
        referId={referId}
        className="invisible transition-all duration-300 group-hover/item:visible"
      />
    </div>
  </>
)

interface SortableItemProps {
  id: string
  type: string
}

function SortableItem({ id, type }: SortableItemProps) {
  const { t: translations } = useTranslation()
  const t = translations('CreateWhatsApp.Body.Editor', { returnObjects: true })

  const { setNodeRef, transform, transition, listeners, attributes, isDragging } = useSortable({
    id,
    animateLayoutChanges: () => false,
  })
  const style = {
    transform: cssDndKit.Translate.toString(transform),
    transition,
  }

  const index = whatsAppEditorActions.findIndexById(id)
  const dataElement = WhatsAppEditorStore.messageBodyPartsItem[index] || []

  const byteValueNumberFormatter = Intl.NumberFormat('en', {
    notation: 'compact',
    style: 'unit',
    unit: 'byte',
    unitDisplay: 'narrow',
  })

  const typeItems = {
    text: (
      <div className={cn(className['base-item'], 'group/item')}>
        <EditorTextWhatsapp referId={id} />
        <ActionButtons
          handleListeners={listeners}
          isDragging={isDragging}
          referId={id}
          className="invisible transition-all duration-300 group-hover/item:visible"
        />
      </div>
    ),
    delay: (
      <>
        <div className={cn(className['base-item'])}>
          <div className={cn(className['delay-block'])}>
            <div className="flex items-center justify-center gap-x-[14px]">
              <Icons.Timer width={24} height={24} />
              <span className={cn(className['item-text'])}>{t.delay}</span>
            </div>
            <span className={cn(className['item-text'])}>{t.timerDelay}</span>
          </div>
          <ActionButtons handleListeners={listeners} isDragging={isDragging} referId={id} />
        </div>
      </>
    ),
    image: (
      <UploadBlock
        handleListeners={listeners}
        isDragging={isDragging}
        referId={id}
        icon={<Icons.Images width={18} height={18} stroke="#20009E" />}
        fileName={(dataElement as MessageItem).fileInfo?.name ?? 'image'}
        fileSize={byteValueNumberFormatter.format((dataElement as MessageItem).fileInfo?.size ?? 0)}
      />
    ),
    audio: (
      <>
        <div className={cn(className['base-item'], 'group/item')}>
          <EditorAudio
            referId={id}
            onChange={whatsAppEditorActions.setContentById}
            content={WhatsAppEditorStore.messageBodyPartsItem[index]?.content}
          />
          <ActionButtons
            referId={id}
            handleListeners={listeners}
            isDragging={isDragging}
            className="invisible transition-all duration-300 group-hover/item:visible"
          />
        </div>
      </>
    ),
    file: (
      <UploadBlock
        handleListeners={listeners}
        isDragging={isDragging}
        referId={id}
        icon={<Icons.PaperClip width={18} height={18} stroke="#20009E" />}
        fileName={(dataElement as MessageItem).fileName ?? t.namelessFile}
        fileSize={byteValueNumberFormatter.format(
          (dataElement as MessageItem)?.fileInfo?.size ?? 0,
        )}
      />
    ),
    video: (
      <UploadBlock
        handleListeners={listeners}
        isDragging={isDragging}
        referId={id}
        icon={<Icons.Video width={18} height={18} stroke="#20009E" />}
        fileName={(dataElement as MessageItem).fileInfo?.name ?? 'video'}
        fileSize={byteValueNumberFormatter.format(
          (dataElement as MessageItem)?.fileInfo?.size ?? 0,
        )}
      />
    ),
  } as Partial<Record<EditorType, ReactNode>>

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={cn(className['sortable-item'], { 'cursor-grabbing': isDragging })}
    >
      {typeItems[type as EditorType]}
    </li>
  )
}

interface EditorListProps {
  items: MessageItem[]
  onChangeList: (data: MessageItem[]) => void
}

export default function EditorList({ items, onChangeList }: EditorListProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    }),
  )

  if (!items && (items as MessageItem[]).length) {
    return
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) {
          const activeIndex = items.findIndex(({ id }) => id === active.id)
          const overIndex = items.findIndex(({ id }) => id === over.id)
          onChangeList(arrayMove(items, activeIndex, overIndex))
        }
      }}
      modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
    >
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex w-full flex-col gap-3">
          {items.map((item) => (
            <SortableItem key={item.id} id={item.id} type={item.format ?? 'text'} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}
