import { cn } from '@/shared/lib/classnames'

type TriggerQuantityType = 'registered' | 'connected' | 'disconnected' | 'archived'

interface TriggerQuantityCardProps {
  type: TriggerQuantityType
  title: string
  quantity: number
}

export default function TriggerQuantityCard({ title, quantity, type }: TriggerQuantityCardProps) {
  const quantityColorMap: Record<TriggerQuantityType, string> = {
    registered: 'text-[#1F2123]',
    connected: 'text-[#78BB00]',
    disconnected: 'text-[#C5004C]',
    archived: 'text-[#1F2123]',
  }

  return (
    <div className="flex flex-col items-start justify-start gap-2">
      <p className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-slate-10 text-sm leading-[120%]">
        {title}
      </p>

      <p
        className={cn(
          '-tracking-[0.16px] font-bold font-plus-jakarta-sans text-[32px] leading-[120%]',
          quantityColorMap[type],
        )}
      >
        {quantity}
      </p>
    </div>
  )
}
