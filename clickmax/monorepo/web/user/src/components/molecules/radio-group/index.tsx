import { RadioGroup as RadioGroupPrimitive } from '@headlessui/react'
import { cn } from '@/shared/lib/classnames'

interface RadioItem {
  id: string | number | boolean
  title: string | JSX.Element
  subtitle?: string
  count?: number
}

interface RadioGroupProps {
  onChange: (value: string | number) => void
  itens: RadioItem[]
  value: string | number | boolean
  optionClass?: string
  itemsClass?: string
  textClass?: string
  children?: React.ReactNode
  className?: string
  showCircle?: boolean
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
  showCircle = true,
}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      defaultValue={1}
      value={value}
      onChange={onChange}
      className={cn('flex flex-col gap-4', className)}
    >
      {itens.map((item) => (
        <RadioGroupPrimitive.Option
          key={item.title as string}
          value={item.id}
          className={cn(optionClass || 'cursor-pointer')}
        >
          {({ checked }) => (
            <div>
              <div
                className={cn(itemsClass, 'flex gap-6', {
                  'bg-[#000000]/[4%]': checked,
                })}
              >
                <div className="flex gap-6">
                  {showCircle && (
                    <div
                      className={cn(
                        'mt-[2px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]',
                        {
                          'border-[#1F2123]': checked,
                        },
                      )}
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full">
                        <i
                          className={cn(
                            'block h-[10px] w-[10px] rounded-full',
                            checked && 'bg-[#1F2123]',
                          )}
                        />
                      </span>
                    </div>
                  )}
                  <div className="w-full">
                    <p className={cn(textClass || 'text-[#1F2123]')}>{item.title}</p>
                    {item.subtitle && <p className="mt-1 text-subtitle">{item.subtitle}</p>}
                  </div>
                </div>
                <div>{checked && children}</div>
              </div>
              {item.count && (
                <span className="rounded-lg border border-gray-300 px-2 py-1 font-medium text-gray-700 text-xs">
                  {item.count}
                </span>
              )}
            </div>
          )}
        </RadioGroupPrimitive.Option>
      ))}
    </RadioGroupPrimitive>
  )
}
