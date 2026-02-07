import type { JSX } from 'react'
import { useState } from 'react'
import { cn } from '../cn'
import { ToggleVisibilityButton } from '../toggle-visibility-button'
import { InputAdornment } from './input-adornment'
import { InputAdornmentWrapper } from './input-adornment-wrapper'
import { InputField } from './input-field'

interface InputPasswordProps {
  className?: string
  error?: boolean
  textError?: string
  name?: string
  disabled?: boolean
  InitialHidePassword?: boolean
}
export function InputPassword({
  error,
  textError,
  name,
  disabled,
  InitialHidePassword = true,
}: InputPasswordProps): JSX.Element {
  const [hidePassword, setHidePassword] = useState(InitialHidePassword)

  return (
    <InputAdornmentWrapper
      rightAdornment={
        <InputAdornment>
          {
            <ToggleVisibilityButton
              visible={hidePassword}
              onToggleVisibility={setHidePassword}
              disabled={disabled}
            />
          }
        </InputAdornment>
      }
      textError={textError}
      error={error}
      disabled={disabled}
      name={name}
      className={cn('cm-input-password')}
    >
      <InputField
        colorScheme="primary"
        size="medium"
        type={hidePassword ? 'password' : 'text'}
        name={name}
        error={error}
        disabled={disabled}
      />
    </InputAdornmentWrapper>
  )
}
