import { cn } from '@/shared/lib/classnames'

interface CardProps {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  className?: string
}

export default function Card({ title, icon, children, className }: CardProps) {
  return (
    <div
      className={cn(
        'w-[402px] rounded-2xl border border-[#0000000A] bg-white p-6 shadow-table-row',
        className,
      )}
    >
      <div className="flex items-center gap-[10px]">
        {icon}
        <h1 className="font-semibold text-[#1C2024] text-[18px]">{title}</h1>
      </div>
      <div className="-mx-6 my-4 h-[1px] bg-[#0000000A]" />
      {children}
    </div>
  )
}
