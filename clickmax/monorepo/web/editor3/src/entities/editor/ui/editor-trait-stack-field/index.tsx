import type { DragEndEvent } from '@dnd-kit/core'
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToFirstScrollableAncestor, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import * as Popover from '@radix-ui/react-popover'
import type { Trait } from 'grapesjs'
import { cn } from '@/shared/lib/classnames'
import { Delete, DragIndicator, PlusCircle } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import type { StackTraitOption } from '../../model/contracts'

interface StackItemProps {
  label: string
  value: string
  onRemove: () => void
  onChange: (params: { value: string; key: keyof StackTraitOption }) => void
}

function StackItem({ label, value, onRemove, onChange }: StackItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: value,
    animateLayoutChanges: () => false,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <li
          className="flex w-full cursor-pointer items-center justify-between gap-2 border-gray-200 border-b p-2 transition-colors last-of-type:border-b-0 hover:bg-gray-100"
          ref={setNodeRef}
          style={style}
          {...attributes}
        >
          <span className="flex max-w-[200px] items-center gap-1 break-words font-semibold text-xs">
            <DragIndicator
              width={16}
              height={16}
              className={cn('cursor-grab', { 'cursor-grabbing': isDragging })}
              {...listeners}
            />
            {label}
          </span>

          <button onClick={() => onRemove()}>
            <Delete width={20} height={20} className="stroke-gray-500" />
          </button>
        </li>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="z-50 my-[10px] w-[288px] rounded-2xl border border-gray-200 border-solid bg-white p-6 data-[state=open]:data-[side=bottom]:animate-slideUpAndFade data-[state=open]:data-[side=left]:animate-slideRightAndFade data-[state=open]:data-[side=right]:animate-slideLeftAndFade data-[state=open]:data-[side=top]:animate-slideDownAndFade"
          side="left"
          sideOffset={182}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="option-label" className="font-semibold text-gray-900 text-xs">
              Label
            </label>
            <Input
              id="option-label"
              defaultValue={label}
              onBlur={(event) => {
                onChange({ value: event.target.value, key: 'label' })
              }}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <label htmlFor="option-label" className="font-semibold text-gray-900 text-xs">
              Valor
            </label>
            <Input
              id="option-label"
              defaultValue={value}
              onBlur={(event) => {
                onChange({ value: event.target.value, key: 'value' })
              }}
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

interface EditorStackFieldProps {
  trait: Trait
}

export function EditorTraitStackField({ trait }: EditorStackFieldProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const getItems = () => trait.getValue() as Array<StackTraitOption>

  const items = getItems()

  function handleAdd() {
    const values = getItems()
    const newLength = values.length + 1

    const newItem = { value: newLength, label: `Nova opção ${newLength}` }
    trait.setValue([...values, newItem])
  }

  function handleChange({
    newValue,
    key,
    index,
  }: {
    newValue: string
    key: keyof StackTraitOption
    index: number
  }) {
    const currentItem = items[index]
    if (!currentItem) return

    currentItem[key] = newValue
    trait.setValue([...items])

    return
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (active.id !== over?.id) {
      const item = items.find(({ value }) => value === active.id)
      const newIndex = items.findIndex(({ value }) => value === over?.id)

      if (!item) return

      const filteredItems = getItems().filter((current) => current.value !== item.value)

      filteredItems.splice(newIndex, 0, item)
      trait.setValue(filteredItems)
    }
  }

  return (
    <div className="flex gap-6">
      <ol className="flex-1 overflow-hidden rounded-md border border-gray-200">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
        >
          <SortableContext
            items={items.map(({ value }) => value)}
            strategy={verticalListSortingStrategy}
          >
            {items.map(({ label, value }, index) => {
              return (
                <StackItem
                  key={index}
                  label={label}
                  value={value}
                  onChange={({ value: newValue, key }) => handleChange({ index, key, newValue })}
                  onRemove={() => {
                    const newValue = getItems().filter((current) => current.value !== value)

                    trait.setValue(newValue)
                  }}
                />
              )
            })}
          </SortableContext>
        </DndContext>
      </ol>

      <button
        onClick={handleAdd}
        className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-white"
      >
        <PlusCircle className="stroke-white" />
      </button>
    </div>
  )
}
