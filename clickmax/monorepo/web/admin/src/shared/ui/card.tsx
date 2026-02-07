import { cn } from '../lib/classnames'

interface CardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string
  value?: number
  active: boolean
  color?: string
}

export const Card: React.FC<CardProps> = ({ title, value, active, color, ...props }) => {
  return (
    <button
      {...props}
      className={cn(
        'flex w-full max-w-[306px] flex-col gap-1 rounded-2xl border bg-[#f0f4f4] p-3 transition-all hover:border-[#D4FF00]',
        { 'bg-black-base': active },
      )}
    >
      <p
        className={cn('font-semibold text-gray-900 text-lg', {
          'text-[#D4FF00]': active,
        })}
      >
        {title}
      </p>
      <p className={`font-semibold text-[40px] ${color}`}>{value}</p>
    </button>
  )
}
