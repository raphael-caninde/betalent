import { HoverCard, Table as TablePrimitive } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'

interface Column {
  column: JSX.Element | string
  className?: string
}

export interface RowItem {
  item: ReactNode
  className?: string
  noLink?: boolean
}

export interface RowOption {
  icon: ReactNode
  payload?: { disabled?: boolean }
  onClick?: () => void
  link?: string
  external?: boolean
  blank?: boolean
  name?: string
}

interface TableProps {
  columns?: Column[]
  rows: RowItem[][]
  options?: RowOption[][]
  rowLinks?: string[]
  isImage?: boolean
  isButton?: boolean
  isCheckbox?: boolean
  classNameTableRoot?: classNames.Argument
  classNameHeader?: classNames.Argument
  classNameHeaderRow?: classNames.Argument
  classNameHeaderCell?: classNames.Argument
  classNameBody?: classNames.Argument
  classNameBodyRow?: classNames.Argument
  classNameBodyCell?: classNames.Argument
  boxClassName?: classNames.Argument
}

export default function Table({
  columns,
  rows,
  options,
  rowLinks,
  classNameTableRoot,
  classNameHeader,
  classNameHeaderRow,
  classNameHeaderCell,
  classNameBody,
  classNameBodyRow,
  classNameBodyCell,
  boxClassName,
}: TableProps) {
  return (
    <TablePrimitive.TableRoot
      boxClassName={boxClassName as string}
      className={classNameTableRoot as string}
    >
      <TablePrimitive.TableHeader className={classNameHeader as string}>
        <TablePrimitive.TableRow className={cn(classNameHeaderRow, 'group mb-[7px]')}>
          {columns?.map(({ column, className }, cellIndex) => (
            <TablePrimitive.TableHeaderCell
              key={cellIndex}
              className={cn(classNameHeaderCell, className, 'bg-white')}
            >
              {column}
            </TablePrimitive.TableHeaderCell>
          ))}
        </TablePrimitive.TableRow>
      </TablePrimitive.TableHeader>

      <TablePrimitive.TableBody className={classNameBody as string}>
        {rows?.map((items, rowIndex) => {
          const rowOptions = options ? options[rowIndex] || [] : []
          const rowLink = rowLinks?.[rowIndex]

          return (
            <HoverCard.Root key={rowIndex} openDelay={200} closeDelay={0}>
              <HoverCard.Trigger asChild>
                <TablePrimitive.TableRow
                  key={rowIndex}
                  className={cn('group mt-1', classNameBodyRow)}
                >
                  {items?.map(({ item, className, noLink }, cellIndex) => (
                    <TablePrimitive.TableBodyCell
                      key={cellIndex}
                      data-no-link={noLink ? 'true' : undefined}
                      className={cn(
                        classNameBodyCell,
                        className,
                        'bg-[#FAFBFB] group-hover:bg-[#f5f8ee]',
                        {
                          'cursor-pointer': rowLink && !noLink,
                        },
                      )}
                    >
                      {rowLink && !noLink ? (
                        <Link to={rowLink} className="w-full">
                          {item}
                        </Link>
                      ) : (
                        item
                      )}
                    </TablePrimitive.TableBodyCell>
                  ))}
                </TablePrimitive.TableRow>
              </HoverCard.Trigger>
              {rowOptions.length > 0 && (
                <HoverCard.Portal>
                  <HoverCard.Content sideOffset={-117} align="end">
                    <div className="flex w-full gap-6">
                      {rowOptions.map((item) => {
                        const handleClick = (() => {
                          if (item.payload?.disabled) {
                            return undefined
                          }

                          if (typeof item.onClick === 'function') {
                            return item.onClick
                          }

                          if (typeof item.payload === 'function') {
                            return item.payload
                          }

                          return undefined
                        })()

                        const isClickable = item.payload || item.onClick

                        return isClickable ? (
                          <button
                            type="button"
                            key={item.name}
                            onClick={handleClick}
                            className="cursor-pointer"
                          >
                            {item.icon}
                          </button>
                        ) : (
                          <a
                            key={item.name}
                            href={item.link || `https://${item.external}`}
                            target={item.external || item.blank ? '_blank' : undefined}
                            data-no-link="true"
                          >
                            {item.icon}
                          </a>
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
