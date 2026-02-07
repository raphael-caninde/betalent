import { cn } from '@/shared/lib/classnames'

interface InfoCardProps {
  title: string
  children: React.ReactNode
  cardClassName?: string
}

export const InfoCard = ({ title, children, cardClassName }: InfoCardProps) => {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-semibold text-gray-900 text-sm">{title}</p>
      <div
        className={cn(
          'flex min-w-[500px] max-w-[500px] flex-col rounded-2xl bg-[#F8F9FA] p-8',
          cardClassName,
        )}
      >
        {children}
      </div>
    </div>
  )
}
