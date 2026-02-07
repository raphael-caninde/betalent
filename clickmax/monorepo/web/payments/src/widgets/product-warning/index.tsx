import { cn } from '@/shared/lib/classnames'
import { Warning } from '@/shared/ui/icons'

export const ProductWarning = ({ fullWidth = false }) => {
  return (
    <div
      className={cn(
        'mt-5 flex w-full max-w-[1020px] flex-row items-center gap-2 rounded-lg bg-yellow-100 p-3',
        { 'max-w-full': fullWidth },
      )}
    >
      <Warning />
      <h4 className="font-manrope font-medium text-black-base text-xs leading-[18px]">
        O checkout estará liberado para vendas assim que seu produto for aprovado pela moderação.
      </h4>
    </div>
  )
}
