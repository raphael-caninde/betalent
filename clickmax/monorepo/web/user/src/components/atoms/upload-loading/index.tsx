import { cn } from '@/shared/lib/classnames'

interface UploadLoadingProps {
  progress: number
}

const UploadLoading = ({ progress }: UploadLoadingProps) => {
  return (
    <div className="h-[120px] w-full rounded-2xl border border-gray-100 border-dashed">
      <div
        className={cn('relative top-0 left-0 h-full rounded-l-2xl bg-green-100', {
          'rounded-r-2xl': progress === 100,
        })}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

UploadLoading.displayName = 'UploadLoading'

export default UploadLoading
