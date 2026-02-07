import { cn } from '@/shared/lib/classnames'

interface ModerationProjectStepsProps {
  children: React.ReactNode
  className?: string
}

interface StepProps {
  stepNumber: number
  title: string
  children: React.ReactNode
}

export const ModerationProjectSteps = ({ children, className }: ModerationProjectStepsProps) => {
  return <div className={cn('flex flex-col gap-10', className)}>{children}</div>
}

export const Step = ({ stepNumber, title, children }: StepProps) => {
  return (
    <div>
      <div className="flex items-center gap-2 pb-10">
        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-black-base text-sm text-white">
          {stepNumber}
        </div>
        <p>{title}</p>
      </div>
      <div>{children}</div>
    </div>
  )
}
