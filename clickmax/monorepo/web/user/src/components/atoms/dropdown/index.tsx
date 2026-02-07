import {
  MenuButton,
  MenuItem,
  MenuItems,
  Menu as MenuPrimitive,
  Transition as TransitionPrimitive,
} from '@headlessui/react'
import { Link } from '@tanstack/react-router'
import { Fragment } from 'react'
import { cn } from '@/shared/lib/classnames'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'
import Icons from '../icons'

type Option = {
  payload?: {
    disabled?: boolean
  }
  onClick?: () => void
  event_label?: string
  event_category?: string
  divide?: boolean
  icon?: React.ReactNode
  name?: string
  link?: string
  external?: string
  blank?: boolean
}

type DropdownProps = {
  options: Option[]
  iconClass?: string
  buttonClass?: string
  buttonChildren?: React.ReactNode
  itemClass?: string
  disableButton?: boolean
  [key: string]: unknown
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  iconClass,
  buttonClass,
  buttonChildren,
  itemClass,
  disableButton,
  ...props
}) => {
  return (
    <div className="relative">
      <MenuPrimitive as="div">
        {disableButton ? (
          <div className={cn(buttonClass, 'opacity-50')}>
            {buttonChildren || (
              <Icons.Dots className={cn(iconClass || 'stroke-[#363940]', 'cursor-not-allowed')} />
            )}
          </div>
        ) : (
          <MenuButton className={cn(buttonClass)} data-cy={props?.['data-cy']}>
            {buttonChildren || <Icons.Dots className={cn(iconClass || 'stroke-[#363940]')} />}
          </MenuButton>
        )}
        <TransitionPrimitive
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <MenuItems
            className={cn(
              '-top-1 absolute right-[100%] z-10 w-[195px] origin-top-right rounded-[4px] border border-[#CDD8E9] bg-white transition duration-100 ease-out',
              itemClass,
            )}
          >
            <div className="px-2 py-1">
              {options.map((item, index) => (
                <div
                  key={item.name || index}
                  className={item.divide ? 'divide-gray-100 border-t' : undefined}
                >
                  {item.payload || item.onClick ? (
                    <MenuItem>
                      <div
                        className={cn('hover:bg-gray-100', {
                          '!cursor-not-allowed opacity-50': item.payload?.disabled,
                        })}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (item.payload?.disabled) {
                              return
                            }

                            if (item.event_label) {
                              triggerGTagEvent('click', {
                                event_label: item.event_label,
                                event_category: item.event_category || 'engagement',
                              })
                            }

                            return item?.onClick?.()
                          }}
                          className="group flex w-full cursor-pointer items-center justify-start gap-3 rounded-md px-1 py-2 font-normal text-heading text-xs"
                        >
                          {item.icon}
                          {item.name}
                        </button>
                      </div>
                    </MenuItem>
                  ) : (
                    <MenuItem>
                      <Link
                        to={item.link || `https://${item.external}`}
                        target={item.external || item.blank ? '_blank' : undefined}
                        className="group flex w-full items-center gap-3 rounded-md px-1 py-2 font-normal text-heading text-xs hover:bg-gray-100"
                        onClick={() => {
                          triggerGTagEvent('click', {
                            event_label: item.event_label,
                            event_category: item.event_category || 'engagement',
                          })
                        }}
                      >
                        {item.icon}
                        {item.name}
                      </Link>
                    </MenuItem>
                  )}
                </div>
              ))}
            </div>
          </MenuItems>
        </TransitionPrimitive>
      </MenuPrimitive>
    </div>
  )
}

export default Dropdown
