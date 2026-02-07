import type * as React from 'react'
import { cn } from '../lib/classnames'

interface DashedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: React.ReactNode
  title: string
  onClick: () => void
}

const DashedButton = ({ icon, onClick, title, className }: DashedButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-center rounded-lg border border-gray-400 border-dashed px-6 py-4 transition-colors duration-150 ease-linear hover:border-gray-500 [&>p]:font-semibold [&>p]:hover:text-primary-500',
        className,
      )}
    >
      {icon}
      <p className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">{title}</p>
    </button>
  )
}

export default DashedButton
