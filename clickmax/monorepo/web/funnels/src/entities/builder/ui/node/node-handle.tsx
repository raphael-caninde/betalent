import type { CSSProperties } from 'react'
import type { HandleType } from 'reactflow'
import { Handle, Position } from 'reactflow'
import { tv } from 'tailwind-variants'

const variants = tv({
  base: '',
  variants: {
    hidden: {
      true: 'invisible',
      false: '!h-3 !w-3',
    },
    position: {
      [Position.Top]: '',
      [Position.Right]: '!-right-1.5',
      [Position.Bottom]: '!-bottom-1.5 !left-[calc(50%-0.15px)]',
      [Position.Left]: '',
    },
  },
})

interface NodeHandleProps {
  position: Position
  id: string
  type: HandleType
  style?: CSSProperties
  hidden?: boolean
  className?: string
  isConnectable?: boolean
}

export function NodeHandle({
  position,
  id,
  type,
  className,
  style,
  hidden,
  isConnectable,
}: NodeHandleProps) {
  return (
    <Handle
      className={variants({
        className,
        hidden,
        position,
      })}
      position={position}
      type={type}
      id={id}
      style={style}
      isConnectable={isConnectable}
    />
  )
}
