import type { JSX } from 'react'
import { cn } from '../cn'
import { EyeHidden, EyeVisible } from '../icons/icons-standalone'

export interface ToggleVisibilityButtonProps {
  visible: boolean
  onToggleVisibility: (visible: boolean) => void
  customEyeStyles?: string
  buttonStyles?: string
  disabled?: boolean
}

const eyeStyles = 'group-active:stroke-primary-300 transition-colors group-hover:stroke-gray-400'

export function ToggleVisibilityButton({
  visible,
  onToggleVisibility,
  customEyeStyles,
  buttonStyles,
  disabled,
}: ToggleVisibilityButtonProps): JSX.Element {
  return (
    <button
      data-cm-component="statistics-box-toggle-visibility"
      className={cn('group', buttonStyles)}
      disabled={disabled}
      type="button"
      onClick={() => {
        onToggleVisibility(!visible)
      }}
    >
      {visible ? (
        <EyeHidden className={cn(eyeStyles, customEyeStyles)} />
      ) : (
        <EyeVisible className={cn(eyeStyles, customEyeStyles)} />
      )}
    </button>
  )
}
