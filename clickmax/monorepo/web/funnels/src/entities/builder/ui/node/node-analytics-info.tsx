import { Loader } from '@/shared/ui/icons'

interface NodeAnalyticsProps {
  title: string
  value: string
  isLoading?: boolean
}

export function NodeAnalyticsInfo({ title, value, isLoading }: NodeAnalyticsProps) {
  return (
    <div>
      <p className="truncate font-inter font-normal text-neutral-base text-xs leading-[150%]">
        {title}
      </p>
      {isLoading ? (
        <div>
          <Loader className="animate-spin" />
        </div>
      ) : (
        <p className="truncate font-medium text-[#565C61] text-sm leading-[150%]">{value}</p>
      )}
    </div>
  )
}
