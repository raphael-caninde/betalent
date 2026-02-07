import { Button } from '@clickmax/ui'
import { Popover, PopoverButton, PopoverPanel, Transition } from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import ReactDOM from 'react-dom'
import { cn } from '@/shared/lib/classnames'
import { ChevronDown } from './icons'

interface DropdownProps {
  options: { component: React.ReactNode }[]
  buttonClass?: string
  itemClass?: string
  controller?: boolean
  closeFunction: () => void
  clearButtonFunction: () => void
  confirmButtonFunction: () => void
  children?: React.ReactNode
  'data-cy'?: string
}

export default function Dropdown({
  options,
  buttonClass,
  itemClass,
  controller,
  closeFunction,
  clearButtonFunction,
  confirmButtonFunction,
  children,
  ...props
}: DropdownProps) {
  const elementRef = useRef<HTMLButtonElement | null>(null)
  const [coordTop, setCoordTop] = useState<number>(0)
  const [coordLeft, setCoordLeft] = useState<number>(0)

  const handleClick = () => {
    const element = elementRef.current
    if (element) {
      const coord = element.getBoundingClientRect()
      setCoordTop(coord.top + window.scrollY + 43)
      setCoordLeft(coord.left + window.scrollX - 23)
    }
  }

  const handleClose = () => {
    if (!controller) {
      closeFunction()
    }
  }

  const onSubmitClear = () => {
    closeFunction()
    clearButtonFunction()
    elementRef.current?.click()
  }

  const onSubmit = () => {
    confirmButtonFunction()
    elementRef.current?.click()
  }

  return (
    <div className="relative">
      <Popover as="div">
        {({ open }) => (
          <>
            <PopoverButton
              className={cn(buttonClass, 'flex w-full items-center gap-2')}
              ref={elementRef}
              onClick={handleClick}
              data-cy={props['data-cy']}
            >
              {children}
              <div
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-3xl',
                  controller && 'bg-primary-900',
                )}
              >
                {controller ? (
                  <ChevronDown width={10} height={5} className="stroke-white" />
                ) : (
                  <ChevronDown
                    width={10}
                    height={5}
                    className={open ? 'stroke-primary-900' : 'stroke-gray-400'}
                  />
                )}
              </div>
            </PopoverButton>

            {ReactDOM.createPortal(
              <Transition
                as={Fragment}
                show={open}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
                afterLeave={handleClose}
              >
                <div
                  className="absolute z-50"
                  style={{ left: `${coordLeft}px`, top: `${coordTop}px` }}
                >
                  <PopoverPanel
                    className={cn(
                      'w-[250px] max-w-[250px] origin-top-right rounded-[4px] border border-[#D7DDE6] bg-white px-4 py-3 transition duration-100 ease-out',
                      itemClass,
                    )}
                    style={{
                      left: `${coordLeft}px`,
                      top: `${coordTop}px`,
                    }}
                  >
                    <div className="w-full">
                      <div className="h-auto max-h-44 w-full overflow-y-auto overflow-x-hidden">
                        {options.map((item, index) => (
                          <div
                            key={index}
                            className="group !justify-start w-full flex-col items-center gap-3 rounded-md p-2 font-normal text-heading text-xs"
                          >
                            {item.component}
                          </div>
                        ))}
                      </div>
                      <div className="flex justify-between gap-4 divide-gray-100 border-t pt-4">
                        <Button
                          type="button"
                          variant="outlined"
                          className="min-w-[100px]"
                          onClick={onSubmitClear}
                        >
                          Limpar
                        </Button>

                        <Button type="button" onClick={onSubmit} className="min-w-[100px]">
                          Aplicar
                        </Button>
                      </div>
                    </div>
                  </PopoverPanel>
                </div>
              </Transition>,
              document.body,
            )}
          </>
        )}
      </Popover>
    </div>
  )
}
