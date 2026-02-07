import { useState } from 'react'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface AccordionItemProps {
  label: string
  children: JSX.Element
  value: string
}

export const AccordionItem: React.FC<AccordionItemProps> = ({ label, value, children }) => {
  const [isOpen, setIsOpen] = useState(false)

  const toggleAccordion = () => {
    setIsOpen((prev) => !prev)
  }

  return (
    <div className="w-full border-[#D9D9D9] border-b pb-4">
      <button
        type="button"
        className="flex w-full items-center justify-between p-1 text-left focus:outline-none"
        onClick={toggleAccordion}
        aria-expanded={isOpen}
        aria-controls={`accordion-content-${value}`}
      >
        <span className="font-bold text-base text-neutral-900 leading-tight">{label}</span>
        <Icons.ArrowDown
          width={8}
          height={8}
          className={cn('transform transition-transform duration-200', { 'rotate-180': isOpen })}
        />
      </button>
      {isOpen && (
        <div id={`accordion-content-${value}`} className="p-1 pt-4">
          {children}
        </div>
      )}
    </div>
  )
}
