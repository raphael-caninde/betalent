import { Popover as PopoverPrimitive, Transition as TransitionPrimitive } from '@headlessui/react'
import { Fragment, useRef, useState } from 'react'
import ReactDOM from 'react-dom'
import { cn } from '@/shared/lib/classnames'

interface PopoverPortalProps {
  options: React.ReactNode
  customPopoverClass?: string
  customBoxItemsClass?: string
  handleClose?: () => void
  isOpenFunction?: () => void
  closeAfterClick?: boolean
  toggleArrowIconState?: () => void
  children: React.ReactNode
  position?: 'left-bottom' | 'right-bottom' | 'left-center' | 'right-center' | 'center'
  [key: string]: unknown
}

export default function PopoverPortal({
  options,
  customPopoverClass,
  customBoxItemsClass,
  handleClose,
  isOpenFunction,
  closeAfterClick = true,
  toggleArrowIconState,
  children,
  position = 'center',
  ...props
}: PopoverPortalProps) {
  const dropdownPortal = document.getElementById('dropdown-portal')
  const elementRef = useRef<HTMLButtonElement>(null)

  const [coordTop, setCoordTop] = useState('0')
  const [coordLeft, setCoordLeft] = useState('0')

  const handleClick = () => {
    const element = elementRef.current
    if (!element) return
    const coord = element.getBoundingClientRect()

    switch (position) {
      case 'center':
        setCoordTop(`${Math.round(coord.top + window.scrollY + 43)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX - 23)}px`)
        break
      case 'left-center':
        setCoordTop(`${Math.round(coord.top + window.scrollY - 10)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX - 255)}px`)

        break
      case 'left-bottom':
        setCoordTop(`${Math.round(coord.top + window.scrollY + 46)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX)}px`)
        break
      case 'right-center':
        setCoordTop(`${Math.round(coord.top + window.scrollY - 10)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX + coord.width + 8)}px`)
        break
      case 'right-bottom':
        setCoordTop(`${Math.round(coord.top + window.scrollY + 43)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX + 8)}px`)
        break
      default:
        setCoordTop(`${Math.round(coord.top + window.scrollY + 43)}px`)
        setCoordLeft(`${Math.round(coord.left + window.scrollX - 23)}px`)
    }

    if (toggleArrowIconState) {
      toggleArrowIconState()
    }
    if (isOpenFunction) {
      isOpenFunction()
    }
  }

  return (
    <div className="relative">
      <PopoverPrimitive as="div">
        {() => (
          <>
            <PopoverPrimitive.Button
              type="button"
              className="flex w-full"
              ref={elementRef}
              onClick={() => handleClick()}
              data-cy={props?.['data-cy']}
            >
              {children}
            </PopoverPrimitive.Button>

            {dropdownPortal &&
              ReactDOM.createPortal(
                <TransitionPrimitive
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                  afterLeave={() => {
                    if (handleClose) {
                      handleClose()
                    }
                    if (toggleArrowIconState) {
                      toggleArrowIconState()
                    }
                  }}
                >
                  <PopoverPrimitive.Panel
                    className={cn(
                      'absolute z-50 w-[250px] max-w-[250px] origin-top-right rounded-[4px] border border-[#D7DDE6] bg-white transition duration-100 ease-out',
                      customPopoverClass,
                    )}
                    style={{ left: coordLeft, top: coordTop }}
                  >
                    <button
                      type="button"
                      className={cn(
                        'flex h-auto max-h-44 w-full overflow-y-auto overflow-x-hidden',
                        customBoxItemsClass,
                      )}
                      onClick={() => closeAfterClick && elementRef.current?.click()}
                    >
                      {options}
                    </button>
                  </PopoverPrimitive.Panel>
                </TransitionPrimitive>,
                dropdownPortal,
              )}
          </>
        )}
      </PopoverPrimitive>
    </div>
  )
}
