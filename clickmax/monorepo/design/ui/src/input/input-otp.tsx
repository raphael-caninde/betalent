import { OTPInput, OTPInputContext } from 'input-otp'
import React from 'react'
import { cn } from '../cn'

function InputOTPContent({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
  error?: boolean
}) {
  return (
    <OTPInput
      inputMode="numeric"
      data-slot="input-otp"
      containerClassName={cn(
        'cm-input-otp-container',
        {
          'cm-input-error': !!props.error,
        },
        containerClassName,
      )}
      className={cn('cm-input-otp-content', className)}
      data-error={!!props.error}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="input-otp-group" className={cn('cm-input-otp-group', className)} {...props} />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  index: number
}) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, placeholderChar, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-placeholder={!char}
      className={cn('group cm-input-otp-slot', className)}
      {...props}
    >
      {char ?? placeholderChar}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-[#565C61] duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="input-otp-separator" {...props}>
      -
    </div>
  )
}

const InputOTP = {
  Content: InputOTPContent,
  Group: InputOTPGroup,
  Slot: InputOTPSlot,
  Separator: InputOTPSeparator,
}

export { InputOTP }
