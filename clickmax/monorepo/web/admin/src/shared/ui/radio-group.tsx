import { Radio, RadioGroup as RadioGroupPrimitive } from '@headlessui/react'
import { cn } from '@/shared/lib/classnames'

interface RadioGroupItem {
  id: number | string
  title: string
  subtitle?: string
}

interface RadioGroupProps {
  onChange: (value: string) => void
  itens: RadioGroupItem[]
  value: string
  optionClass?: string
  itemsClass?: string
  textClass?: string
  children?: React.ReactNode
  className?: string
}

export default function RadioGroup({
  onChange,
  itens,
  value,
  optionClass,
  itemsClass,
  textClass,
  children,
  className,
}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      value={value}
      onChange={onChange}
      className={cn('flex flex-col gap-2', className)}
    >
      {itens.map((item, index) => (
        <Radio key={index} value={item.id} className={cn(optionClass || 'cursor-pointer')}>
          {({ checked }) => (
            <>
              <div className={cn(itemsClass, 'flex gap-6')}>
                <div
                  className={cn(
                    'mt-[2px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]',
                    {
                      'border-primary-900': checked,
                    },
                  )}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full">
                    <i
                      className={cn(
                        'block h-[10px] w-[10px] rounded-full',
                        checked && 'bg-primary-900',
                      )}
                    />
                  </span>
                </div>
                <div className="w-full">
                  <p className={cn(textClass || 'text-[#374151]')}>{item.title}</p>
                  {item.subtitle && <p className="mt-1 text-subtitle">{item.subtitle}</p>}
                </div>
              </div>
              {checked && children}
            </>
          )}
        </Radio>
      ))}
    </RadioGroupPrimitive>
  )
}
