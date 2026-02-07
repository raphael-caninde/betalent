export type ExcludeNull<T> = {
  [U in keyof T]: Exclude<T[U], null>
}

export interface WindComponent {
  children: React.ReactNode
  className?: string
}

export interface TableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  index?: number
  lastIndex?: boolean
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  index?: number
  lastIndex?: boolean
}

export interface TableDataCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  index?: number
  lastIndex?: boolean
}

export interface TableColumn {
  props?: TableHeaderCellProps
  content: React.ReactNode
}

export interface TableData {
  rowProps?: TableRowProps
  cells: { content: React.ReactNode; props?: TableDataCellProps }[]
}

export interface ColorPickerOption {
  color: string | null
  outline?: boolean
}

export interface DynamicFieldOption {
  value: string
  label: string
}
