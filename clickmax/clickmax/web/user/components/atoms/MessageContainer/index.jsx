import { cn } from '@/utils/classnames'

export function MessageContainer ({
  className,
  isLoading,
  hasContent,
  ...props
}) {
  return (
    <div
      className={cn(
        'w-full rounded-lg outline-dashed outline-[1.5px] outline-gray-300 hover:outline-primary-500',
        {
          'outline-none': isLoading,
          'flex rounded-b-none rounded-lg bg-[#F9FAFB] outline outline-[1.5px] items-center':
            hasContent,
        },
        className
      )}
      {...props}
    />
  )
}
