import { Loader } from '../icons.jsx'

interface EdgeAnalyticsProps {
  percentage: number
  value: string
  isLoading?: boolean
}

export function EdgeAnalytics({ percentage, value, isLoading }: EdgeAnalyticsProps) {
  return (
    <div
      className="flex min-w-[80px] flex-col items-center justify-center rounded-lg border border-[#F0F0F3] p-2 shadow-dropdown backdrop-blur"
      style={{
        background:
          'radial-gradient(55.24% 68.53% at 40% 107.01%, rgb(254 255 228 / 27%) 0%, rgb(212 255 0 / 4%) 100%), rgba(239, 241, 242, 0.9)',
      }}
    >
      {isLoading ? (
        <Loader className="animate-spin" />
      ) : (
        <>
          <p className="font-inter font-normal text-neutral-base text-sm leading-[150%]">
            {percentage.toFixed(1)}%
          </p>
          <p className="font-inter font-medium text-[#565C61] text-sm leading-[150%]">{value}</p>
        </>
      )}
    </div>
  )
}
