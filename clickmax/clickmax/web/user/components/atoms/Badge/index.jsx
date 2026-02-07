import { ColorScheme } from '@/constants'
import { cn } from '@/utils/classnames'
import { Icons, Spinner } from '..'

export default function Badge ({ children, colorScheme = ColorScheme.GREEN, containerClass }) {
  const className = {
    [ColorScheme.RED]: 'bg-error-min border-error-light',
    [ColorScheme.GREEN]: 'bg-success-minus border-success-light',
    [ColorScheme.ORANGE]: 'bg-orange-100/80 border-error-light',
    [ColorScheme.YELLOW]: 'bg-orange-100/80 border-error-light',
    [ColorScheme.DARK_BLUE]: 'bg-details-hover border-secondary-minus',
  }

  const icon = {
    [ColorScheme.RED]: <Icons.Inactive width={14} height={14} className='fill-error-max' />,
    [ColorScheme.GREEN]: <Icons.Active width={14} height={14} className='stroke-success-max fill-success-max' />,
    [ColorScheme.ORANGE]: <Icons.CloseCircle width={14} height={14} className='stroke-error-min' />,
    [ColorScheme.YELLOW]: <Icons.Warning width={14} height={14} className='stroke-alert-max fill-alert-max' />,
    [ColorScheme.DARK_BLUE]: <Spinner className='w-[14px] h-[14px] fill-secondary-max'/>,
  }

  const currentVariant = className[colorScheme]
  const iconVariant = icon[colorScheme]

  return (
    <span className={cn('inline-flex gap-[6px] items-center text-heading border rounded-3xl px-2 py-1 text-xs font-bold', currentVariant)}>
      {iconVariant}
      {children}
    </span>
  )
}
