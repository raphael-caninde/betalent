import { Modal } from '@clickmax/ui'
import { cn } from '@/shared/lib/classnames'
import { CloseModal } from '@/shared/ui/icons'

interface HeaderTextModalProps {
  title: React.ReactNode
  onChangeClick?: () => void
  className?: string
  titleClassName?: string
}

export function HeaderTextModal({
  title,
  onChangeClick,
  className,
  titleClassName,
}: HeaderTextModalProps) {
  return (
    <div className={cn('flex w-full flex-col gap-4', className)}>
      <div className="flex w-full justify-end">
        <button type="button" onClick={onChangeClick}>
          <CloseModal className="text-neutral-base" />
        </button>
      </div>

      <Modal.Title
        className={cn(
          'flex w-full gap-4 border-[#00000014] border-b pb-6 text-left font-bold font-plus-jakarta-sans text-[32px] text-neutral-ultra-dark leading-[120%] tracking-[-0.16px]',
          titleClassName,
        )}
      >
        {title}
      </Modal.Title>
    </div>
  )
}
