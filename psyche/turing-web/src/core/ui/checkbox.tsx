import * as CheckboxPrimitives from '@radix-ui/react-checkbox';
import { RiCheckFill } from '@remixicon/react';
import type React from 'react';
import { cx } from '../lib/tailwind/tailwind-utils';

interface CheckboxProps {
  id: string;
  ariaLabel?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  id,
  ariaLabel,
  checked,
  onCheckedChange,
  disabled = false,
  className = '',
}) => {
  return (
    <CheckboxPrimitives.Root
      id={id}
      aria-label={ariaLabel}
      data-state={checked ? 'checked' : 'unchecked'}
      data-disabled={disabled ? 'true' : 'false'}
      data-checked={checked ? 'true' : 'false'}
      className={cx(
        className,
        'flex h-4 w-4 items-center justify-center rounded',
        checked ? 'bg-neutral-0' : 'border border-neutral-400',
        disabled ? 'cursor-not-allowed bg-gray-500' : 'cursor-pointer',
      )}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
    >
      <CheckboxPrimitives.Indicator>
        {checked && <RiCheckFill className="size-4 text-neutral-1000" />}
      </CheckboxPrimitives.Indicator>
    </CheckboxPrimitives.Root>
  );
};

export default Checkbox;
