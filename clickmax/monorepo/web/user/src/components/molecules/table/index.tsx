import { HoverCard, Table as TablePrimitive } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import NotFoundTable from './not-found'

interface Column {
  column: JSX.Element | string
  className?: string
}

export interface RowItem {
  item: ReactNode | ((props: any) => React.ReactNode)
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
  subItem?: RowItem[][][]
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
  subItem,
}: TableProps) {
  const [openRows, setOpenRows] = useState<number[]>([])
  const navigate = useNavigate()

  const handleRowClick = (rowIndex: number) => {
    setOpenRows((prev) =>
      prev.includes(rowIndex) ? prev.filter((idx) => idx !== rowIndex) : [...prev, rowIndex],
    )
  }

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

      {rows.length === 0 && <NotFoundTable />}

      <TablePrimitive.TableBody className={classNameBody as string}>
        {rows?.map((items, rowIndex) => {
          const rowOptions = options ? options[rowIndex] || [] : []
          const rowLink = rowLinks?.[rowIndex]
          const hasSubItems = subItem?.[rowIndex] && (subItem[rowIndex]?.length ?? 0) > 0
          const isOpen = openRows.includes(rowIndex)

          return (
            <>
              <HoverCard.Root key={rowIndex} openDelay={200} closeDelay={0}>
                <HoverCard.Trigger asChild>
                  <TablePrimitive.TableRow
                    key={rowIndex}
                    className={cn(
                      'group mt-1',
                      classNameBodyRow,
                      isOpen && hasSubItems ? '!rounded-b-none' : 'rounded-b-lg',
                      {
                        'cursor-pointer': rowLink || hasSubItems,
                      },
                    )}
                    onClick={(e) => {
                      const target = e.target as HTMLElement
                      const noLinkElement = target.closest('[data-no-link="true"]')
                      if (noLinkElement) {
                        return
                      }
                      if (hasSubItems) {
                        handleRowClick(rowIndex)
                      } else if (rowLink) {
                        navigate({ to: rowLink })
                      }
                    }}
                  >
                    {items?.map(({ item, className, noLink }, cellIndex) => {
                      const extraProps = cellIndex === 0 ? { isOpen } : {}
                      return (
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
                            isOpen && hasSubItems && '!rounded-b-none',
                          )}
                        >
                          {typeof item === 'function' ? item(extraProps) : item}
                        </TablePrimitive.TableBodyCell>
                      )
                    })}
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
              {hasSubItems &&
                isOpen &&
                subItem?.[rowIndex]?.map((subRow, subIdx, arr) => {
                  const isLastRow = subIdx === arr.length - 1
                  return (
                    <TablePrimitive.TableRow
                      key={`subitem-${rowIndex}-${subIdx}`}
                      className={cn(
                        'my-[1px]',
                        isLastRow ? '!rounded-b-lg !rounded-t-none' : '!rounded-none',
                      )}
                    >
                      {subRow.map(({ item, className, noLink }, cellIndex) => {
                        const isLastCell = cellIndex === subRow.length - 1
                        const isFirstCell = cellIndex === 0
                        return (
                          <TablePrimitive.TableBodyCell
                            key={cellIndex}
                            data-no-link={noLink ? 'true' : undefined}
                            className={cn(
                              className,
                              'bg-[#FAFAFA]/80',
                              isFirstCell && '!rounded-none',
                              isLastCell && '!rounded-none',
                              isLastRow && isFirstCell && '!rounded-bl-lg',
                              isLastRow && isLastCell && '!rounded-br-lg',
                            )}
                          >
                            {typeof item === 'function' ? item({}) : item}
                          </TablePrimitive.TableBodyCell>
                        )
                      })}
                    </TablePrimitive.TableRow>
                  )
                })}
            </>
          )
        })}
      </TablePrimitive.TableBody>
    </TablePrimitive.TableRoot>
  )
}
