import type React from 'react'
import { cn } from '@/shared/lib/classnames'

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = (props) => {
  return (
    <button
      type="button"
      className={cn(
        'w-full rounded-xl bg-[#16A34A] px-6 py-5 font-manrope font-semibold text-base text-white leading-[120%] shadow-sm transition duration-300 ease-in-out hover:bg-[#00583F] hover:opacity-90 active:outline active:outline-2 active:outline-[#047857]',
      )}
      {...props}
    >
      {props.children}
    </button>
  )
}
