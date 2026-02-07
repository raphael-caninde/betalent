import type React from 'react'
import { cn } from '../lib/classnames'

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode
  text: string
  onClick: () => void
}

const ActionButton = ({ icon, onClick, text, className }: ActionButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full flex-col gap-10 rounded-2xl bg-gray-base p-[14px] transition-colors duration-150 ease-linear hover:outline hover:outline-1 hover:outline-gray-200',
        className,
      )}
    >
      {icon}

      <div role="contentinfo" className="flex flex-col gap-4 text-left">
        <p className="font-medium text-black-base text-xs leading-[120%]">{text}</p>
      </div>
    </button>
  )
}

export default ActionButton
