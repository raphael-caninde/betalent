import { cn } from '@/shared/lib/classnames'

interface TableBoxShadowProps {
  className?: string
  children?: React.ReactNode
}

export const TableBoxShadow = ({ className, children }: TableBoxShadowProps) => {
  return (
    <div
      className={cn('relative z-0 overflow-hidden rounded-b-[16px] bg-[#EFF1F2] p-4', className)}
    >
      <div className="absolute inset-x-0 bottom-0 z-[-1] h-[70%]">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#EFF1F2]" />
        <div className="absolute inset-0 after:absolute after:inset-0 after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_bottom,_rgba(212,255,0,0.1)_0%,_transparent_50%)]" />
      </div>
      {children}
    </div>
  )
}
