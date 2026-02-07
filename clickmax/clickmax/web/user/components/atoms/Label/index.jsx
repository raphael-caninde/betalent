import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'

export default function Label ({ children, className, htmlFor, required, ...props }) {
  return (
    <label
    htmlFor={htmlFor}
    className={
      cn('block text-sm font-bold leading-[18px] text-heading mb-2',
        manrope.className,
        className
      )}
    {...props}
    >
      {children}
      {required && <p className='text-[#1D0092] inline ml-1'>*</p>}
    </label>
  )
}
