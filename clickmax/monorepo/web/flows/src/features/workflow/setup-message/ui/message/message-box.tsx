import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { ChevronUpDown, Copy, Trash } from '@/shared/ui/icons'

type MessageBoxProps = {
  children: ReactNode
  stepId: string
  onRemoveStep: () => void
  onCopyStep: () => void
  isButton: boolean
}

export function MessageBox({
  children,
  stepId,
  onRemoveStep,
  onCopyStep,
  isButton,
}: MessageBoxProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: stepId,
    disabled: isButton,
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={!isButton ? style : undefined}
      className="group flex w-full flex-row gap-4"
    >
      {children}
      <div className="w-[18px]">
        <div className="invisible flex w-[18px] flex-col gap-[13px] transition-all ease-in group-hover:visible">
          <button type="button" onClick={onRemoveStep}>
            <Trash width={18} height={18} />
          </button>
          {!isButton ? (
            <>
              <button type="button" onClick={onCopyStep}>
                <Copy width={18} height={18} />
              </button>
              <button {...listeners} {...attributes}>
                <ChevronUpDown width={18} height={18} />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
