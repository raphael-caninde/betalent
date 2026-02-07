'use client'

import { Icons } from '@/components/atoms'
import EditorTextWhatsapp from '../EditorTextWhatsapp'
import { whatsAppEditorActions, whatsAppEditorStore } from '@/store/ducks/whatsAppEditor'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { DndContext, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToVerticalAxis, restrictToFirstScrollableAncestor } from '@dnd-kit/modifiers'
import { CSS as cssDndKit } from '@dnd-kit/utilities'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { EditorAudio } from '@/components/molecules/EditorAudio'

const className = {
  'base-item': 'flex w-full gap-6',
  divider: 'w-full h-px bg-gray-100 my-4',
  'item-text': 'text-sm leading-[120%] -tracking-[0.065px] truncate',
  'delay-block': 'w-full flex justify-between px-6 items-center h-[86px] border rounded-2xl border-gray-300 bg-[#F9FAFB] focus-within:border-gray-500',
  'upload-block': 'flex gap-x-4 p-4 items-center w-full border rounded-2xl border-gray-300 bg-[#F9FAFB] focus-within:border-gray-500',
  'sortable-item': 'w-full inline-block list-none cursor-auto',
  'sortable-list': 'flex flex-col list-none',
}

const ActionButtons = ({ handleListeners, isDragging, refferId, className }) => {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <button type='button' {...handleListeners} className={cn('cursor-grab', { 'cursor-grabbing': isDragging })}>
        <Icons.MovementArrows />
      </button>
      <button type='button' onClick={() => whatsAppEditorActions.duplicate(refferId)}>
        <Icons.Duplicate className="stroke-[#494B4F]" width={18} height={18} />
      </button>
      <button type='button' onClick={() => whatsAppEditorActions.remove(refferId)}>
        <Icons.Delete className="stroke-[#494B4F]" width={18} height={18} />
      </button>
    </div>
  )
}

const UploadBlock = ({ icon, fileName, fileSize, handleListeners, isDragging, refferId }) => (
  <>
    <div className={cn(className['base-item'], 'group/item')}>
      <div className={cn(className['upload-block'])}>
        <div className='p-6 bg-gray-100'>
          {icon}
        </div>
        <div className='flex flex-col max-w-[320px]'>
          <span className={cn(className['item-text'])}>{fileName}</span>
          <span className={cn(className['item-text'])}>{fileSize}</span>
        </div>
      </div>
      <ActionButtons
        handleListeners={handleListeners}
        isDragging={isDragging}
        refferId={refferId}
        className='invisible transition-all duration-300 group-hover/item:visible'
      />
    </div>
    <div className={cn(className.divider)} />
  </>
)

function SortableItem ({ id, type }) {
  const editorTranslates = useTranslations('CreateWhatsApp.Body.Editor')

  const { setNodeRef, transform, transition, listeners, attributes, isDragging } = useSortable({ id, animateLayoutChanges: () => false })
  const style = {
    transform: cssDndKit.Translate.toString(transform),
    transition,
  }

  const index = whatsAppEditorActions.findIndexById(id)
  const dataElement = whatsAppEditorStore.messageBodyPartsItem[index] || []

  const byteValueNumberFormatter = Intl.NumberFormat('en', {
    notation: 'compact',
    style: 'unit',
    unit: 'byte',
    unitDisplay: 'narrow',
  })

  const typeItems = {
    text: (
      <>
        <div className={cn(className['base-item'], 'group/item')}>
          <EditorTextWhatsapp
            placeholder={editorTranslates('placeholder')}
            onChange={whatsAppEditorActions.setContentById}
            refferId={id}
            initialContent={whatsAppEditorStore.messageBodyPartsItem[index].content} />
          <ActionButtons handleListeners={listeners} isDragging={isDragging} refferId={id} className='invisible transition-all duration-300 group-hover/item:visible' />
        </div>
        <div className={cn(className.divider)} />
      </>
    ),
    delay: (
      <>
        <div className={cn(className['base-item'])}>
          <div className={cn(className['delay-block'])}>
            <div className='flex gap-x-[14px] justify-center items-center'>
              <Icons.Timer width={24} height={24} />
              <span className={cn(className['item-text'])}>{editorTranslates('delay')}</span>
            </div>
            <span className={cn(className['item-text'])}>{editorTranslates('timerDelay')}</span>
          </div>
          <ActionButtons handleListeners={listeners} isDragging={isDragging} refferId={id} />
        </div>
        <div className={cn(className.divider)} />
      </>
    ),
    image: <UploadBlock handleListeners={listeners} isDragging={isDragging} refferId={id} icon={<Icons.Images width={18} height={18} stroke='#20009E' />} fileName={dataElement.fileInfo ? dataElement.fileInfo.name : 'image'} fileSize={byteValueNumberFormatter.format(dataElement?.fileInfo?.size)} />,
    audio: (
      <>
        <div className={cn(className['base-item'], 'group/item')}>
          <EditorAudio
            refferId={id}
            onChange={whatsAppEditorActions.setContentById}
            content={whatsAppEditorStore.messageBodyPartsItem[index].content}
          />
          <ActionButtons
            handleListeners={listeners}
            isDragging={isDragging}
            refferId={id}
            className='invisible transition-all duration-300 group-hover/item:visible'
          />
        </div>
        <div className={cn(className.divider)} />
      </>
    ),
    file: <UploadBlock handleListeners={listeners} isDragging={isDragging} refferId={id} icon={<Icons.PaperClip width={18} height={18} stroke='#20009E' />} fileName={dataElement.fileName || editorTranslates('namelessFile')} fileSize={byteValueNumberFormatter.format(dataElement?.fileInfo?.size)} />,
    video: <UploadBlock handleListeners={listeners} isDragging={isDragging} refferId={id} icon={<Icons.Video width={18} height={18} stroke='#20009E' />} fileName={dataElement.fileInfo ? dataElement.fileInfo.name : 'video'} fileSize={byteValueNumberFormatter.format(dataElement?.fileInfo?.size)} />,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={cn(className['sortable-item'], { 'cursor-grabbing': isDragging })}
    >
      {typeItems[type]}
    </li>
  )
}

const SortableList = ({ items, onSortEnd }) => {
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
    })
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) {
          const activeIndex = items.findIndex(({ id }) => id === active.id)
          const overIndex = items.findIndex(({ id }) => id === over.id)

          onSortEnd(arrayMove(items, activeIndex, overIndex))
        }
      }}
      modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
    >
      <SortableContext items={items.map(item => item.id)} strategy={verticalListSortingStrategy}>
        <ul className='flex flex-col w-full'>
          {items.map(item => (
            <SortableItem
              key={item.id}
              id={item.id}
              type={item.format}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

export default function EditorList ({ items, onChangeList }) {
  return (
    <>
      {
        (items && items.length > 0) && <SortableList items={items} onSortEnd={onChangeList} />
      }
    </>
  )
}
