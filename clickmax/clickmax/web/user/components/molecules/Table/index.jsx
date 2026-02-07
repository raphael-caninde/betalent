import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { Table as TablePrimitive, HoverCard } from '@clickmax/ui'
import Link from 'next/link'

export default function Table ({ columns, rows, options, isImage, isButton, isCheckbox }) {
  return (
    <TablePrimitive.TableRoot>
      <TablePrimitive.TableHeader>
        <TablePrimitive.TableRow>
          {columns?.map(({ column }, cellIndex) => (
            <TablePrimitive.TableHeaderCell key={cellIndex}
              className={cn('font-medium px-3 text-sm text-black-base',
                cellIndex === 0 ? isImage ? 'w-[100px]' : 'w-full' : 'min-w-[136px]',
                isCheckbox && 'w-[20px]'
              )}>
              {column}
            </TablePrimitive.TableHeaderCell>
          ))}
        </TablePrimitive.TableRow>
      </TablePrimitive.TableHeader>

      <TablePrimitive.TableBody>
        {rows?.map((items, rowIndex) => {
          const rowOptions = options ? options[rowIndex] : []

          return (
            <HoverCard.Root key={rowIndex} openDelay={200} closeDelay={0}>
              <HoverCard.Trigger asChild>
                <TablePrimitive.TableRow
                  className={cn('hover:bg-gray-100 rounded', {
                    'border-t border-gray-100': rowIndex !== 0,
                  })}
                >
                  {items?.map(({ item }, cellIndex) => (
                    <TablePrimitive.TableBodyCell key={cellIndex} className={cn('text-gray-700 px-3', isImage && 'py-[22px]', isButton && 'py-6',
                      cellIndex === items.length - 1 && 'rounded-e',
                      cellIndex === 0 && 'rounded-s',
                    )}>
                      {item}
                    </TablePrimitive.TableBodyCell>
                  ))}
                </TablePrimitive.TableRow>
              </HoverCard.Trigger>
              {rowOptions.length > 0 && (
                <HoverCard.Portal>
                  <HoverCard.Content sideOffset={-117} align="end">
                    <div className="flex w-full gap-6">
                      {rowOptions.map((item, optionIndex) => {
                        const handleClick = (() => {
                          if (item.payload?.disabled) {
                            return
                          }

                          return item.onClick
                            ? item.onClick
                            : () => modalActions.open(item.payload)
                        })()

                        const isClickable = item.payload || item.onClick

                        return isClickable
                          ? (
                            <span
                              key={optionIndex}
                              onClick={handleClick}
                              className='cursor-pointer'
                            >
                              {item.icon}
                            </span>
                            )
                          : (
                            <Link
                              key={optionIndex}
                              href={item.link || `https://${item.external}`}
                              target={(item.external || item.blank) && '_blank'}
                            >
                              {item.icon}
                            </Link>
                            )
                      })}
                    </div>
                  </HoverCard.Content>
                </HoverCard.Portal>
              )}
            </HoverCard.Root>
          )
        })}
      </TablePrimitive.TableBody>
    </TablePrimitive.TableRoot>
  )
}
