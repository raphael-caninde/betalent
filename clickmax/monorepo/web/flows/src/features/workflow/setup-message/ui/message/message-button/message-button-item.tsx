import type { SendMessageButton } from '@clickmax/flows-sdk'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { SendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { ChevronRight, ChevronUpDown } from '@/shared/ui/icons'
import { MessageButtonPopover } from './message-button-popover'

export interface MessageButtonItemProps {
  step: SendButtonMessageStep
  button: SendMessageButton
}

export function MessageButtonItem({ step, button }: MessageButtonItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: button.id,
  })

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  }
  return (
    <div ref={setNodeRef} style={style} className="flex">
      <div className="group/button-item flex h-12 min-w-0 flex-1 items-center border border-gray-200 border-t-0 border-r-0 pr-3 pl-4 hover:border-primary-400 hover:border-t hover:border-r">
        <button type="button" {...listeners} {...attributes}>
          <ChevronUpDown
            width={18}
            height={18}
            className="w-0 cursor-pointer pr-0 transition-all group-hover/button-item:w-auto group-hover/button-item:pr-4"
          />
        </button>
        <span className="overflow-hidden text-ellipsis whitespace-nowrap font-semibold text-[13px] text-gray-900 leading-[15.6px]">
          {button.label}
        </span>
      </div>
      <MessageButtonPopover step={step} button={button}>
        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center border border-gray-200 border-t-transparent hover:border-primary-400 data-[state=open]:border-primary-400"
        >
          <ChevronRight width={16} height={16} className="text-gray-500" />
        </button>
      </MessageButtonPopover>
    </div>
  )
}
