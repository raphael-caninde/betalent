import * as React from 'react'
import { useTranslation } from 'react-i18next'
import type { HandleType } from 'reactflow'
import { Handle, Position } from 'reactflow'
import type { WorkflowStepError } from '@/entities/workflow/lib/validation/validation-helpers'
import { FlowValidationState } from '@/entities/workflow/lib/validation/validation-helpers'
import { cn } from '@/shared/lib/classnames'
import './node.css'
import { Tooltip } from '@/shared/ui/tooltip'

const NodeRoot = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('group flex items-start gap-3', className)} {...props}>
      {children}
    </div>
  ),
)

NodeRoot.displayName = 'NodeRoot'

interface NodeBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  error?: boolean
  isHighlighted?: boolean
  validationState?: FlowValidationState
}

const NodeBox = React.forwardRef<HTMLDivElement, NodeBoxProps>(
  ({ children, className, error, isHighlighted, validationState, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-lg bg-white ring-2 ring-transparent transition-colors duration-150 ease-linear hover:ring-primary-400',
        {
          'ring-1 ring-red-500 hover:ring-2 hover:ring-red-500': error,
          'ring-[3px]': error && (isHighlighted || validationState === FlowValidationState.Invalid),
          'ring-4 ring-primary-400': isHighlighted && !error,
          'ring-red-400 hover:ring-red-400':
            error && validationState === FlowValidationState.Update,
        },
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
)

NodeBox.displayName = 'NodeBox'

const NodeHeader = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      className={cn(
        'flex items-center gap-2 overflow-hidden rounded-tl-lg rounded-tr-lg px-2.5 py-3 font-medium text-[10px] text-black-base',
        className,
      )}
      {...props}
    />
  ),
)

NodeHeader.displayName = 'NodeHeader'

const NodeContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('px-2 py-3', className)} {...props}>
      {children}
    </div>
  ),
)

NodeContent.displayName = 'NodeContent'

const NodeScrollable = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('nowheel react-flow_scrollable max-h-72 overflow-auto', className)}
      {...props}
    />
  ),
)

NodeScrollable.displayName = 'NodeScrollable'

const NodeFooter = React.forwardRef<HTMLElement, React.ButtonHTMLAttributes<HTMLElement>>(
  ({ children, className, disabled, ...props }, ref) => (
    <footer
      ref={ref}
      {...props}
      className={cn(
        'flex h-[26px] items-center justify-end rounded-b-lg border-gray-100 border-t py-3',
        { 'group/footer hover:cursor-pointer hover:bg-gray-100': !disabled },
        className,
      )}
    >
      {children}
    </footer>
  ),
)

NodeFooter.displayName = 'NodeFooter'

const NodeIcon = React.forwardRef<
  HTMLOrSVGElement,
  React.SVGAttributes<HTMLOrSVGElement> & {
    icon: React.ElementType
  }
>(({ className, icon: Icon, ...props }, ref) => (
  <Icon ref={ref} {...props} className={cn('size-5', className)} />
))

NodeIcon.displayName = 'NodeIcon'

const NodeAction = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: React.ReactNode
    action?:
      | 'trigger'
      | 'message'
      | 'condition'
      | 'delay'
      | 'action'
      | 'capture-message'
      | 'connect-automation'
  }
>(({ children, action = 'trigger', className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        'flex h-[38px] w-full items-center justify-center rounded-lg border border-gray-400 border-dashed px-6 py-4 transition-colors duration-150 ease-linear hover:border-gray-500 [&>p]:font-semibold [&>p]:hover:text-primary-500',
        className,
      )}
    >
      {children}
    </button>
  )
})

NodeAction.displayName = 'NodeAction'

const NodeOptions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col items-center gap-3 opacity-0 transition-opacity duration-150 ease-linear group-hover:opacity-100',
        className,
      )}
      {...props}
    />
  ),
)

NodeOptions.displayName = 'NodeOptions'

const NodeOption = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: React.ReactNode
    action?: 'delete' | 'copy' | 'none'
  }
>(({ children, action = 'none', className, ...props }, ref) => {
  return (
    <button ref={ref} {...props} className={cn('hover:opacity-60', className)}>
      {children}
    </button>
  )
})

NodeOption.displayName = 'NodeOption'

const NodeMenu = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex min-w-[207px] flex-col rounded-lg border border-[#0000FF] border-dashed bg-white px-2.5 pt-2.5 pb-[5px]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
)

NodeMenu.displayName = 'NodeMenu'

const NodeMenuItem = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    children?: React.ReactNode
  }
>(({ children, className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        'max-w[187px] h[46px] flex items-center justify-start gap-4 border-gray-200 border-b px-3 py-4 font-medium text-xs transition-colors duration-150 ease-linear [&>p]:hover:text-gray-600 [&>svg]:hover:text-gray-600',
        className,
      )}
    >
      {children}
    </button>
  )
})

NodeMenuItem.displayName = 'NodeMenuItem'

const NodeHandle = React.forwardRef<
  HTMLDivElement,
  { position: Position; id?: string; type: HandleType; className?: string }
>(({ id, position, type, className }, ref) => {
  const defaultClasses = '!bg-gray-300'
  const positionClasses: { [key in Position]?: string } = {
    [Position.Left]: '!size-px !-right-[5px] !top-5',
    [Position.Right]:
      '!relative !-right-[5px] !top-0 !size-2.5 !translate-x-0 !translate-y-0 active:!bg-primary-400 group-hover:!bg-primary-400',
  }

  const classes = cn(defaultClasses, positionClasses[position], className)

  return <Handle id={id} type={type} position={position} className={classes} ref={ref} />
})

NodeHandle.displayName = 'NodeHandle'

const NodeActionTitle = ({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLParagraphElement> & {
  children?: React.ReactNode
}) => {
  return (
    <p className={cn('text-[10px] text-gray-500', className)} {...props}>
      {children}
    </p>
  )
}

const NodeFooterTitle = ({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLParagraphElement> & {
  children?: React.ReactNode
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes' })
  return (
    <p
      className={cn(
        'font-medium text-[9px] text-gray-600 hover:text-gray-700 group-hover/footer:text-black-charcoal',
        className,
      )}
      {...props}
    >
      {children ?? t('next')}
    </p>
  )
}

const NodeWrapper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => (
    <div ref={ref} className={cn('mx-auto', className)} {...props}>
      {children}
    </div>
  ),
)

NodeWrapper.displayName = 'NodeContentWrapper'

const NodeTitle = ({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLParagraphElement> & {
  children?: React.ReactNode
}) => {
  return (
    <h1 className={cn('font-semibold text-gray-400', className)} {...props}>
      {children}
    </h1>
  )
}

interface NodeValidationTooltipProps extends Omit<React.ComponentProps<typeof Tooltip>, 'message'> {
  errors: WorkflowStepError[]
}

const NodeValidationTooltip = ({
  errors,
  children,
  className,
  ...props
}: NodeValidationTooltipProps) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'validation.messages' })

  if (!errors.length) return children

  const message = (
    <>
      {errors.map((e) => (
        <p key={e.code} className="font-semibold text-[10px] leading-3">
          {t(e.code)}
        </p>
      ))}
    </>
  )

  return (
    <Tooltip message={message} className={cn('border-red-500 px-2 py-3', className)} {...props}>
      {children}
    </Tooltip>
  )
}

export const Node = {
  Root: NodeRoot,
  Box: NodeBox,
  Header: NodeHeader,
  Content: NodeContent,
  Action: NodeAction,
  Footer: NodeFooter,
  Option: NodeOption,
  Icon: NodeIcon,
  Options: NodeOptions,
  Menu: NodeMenu,
  MenuItem: NodeMenuItem,
  Handle: NodeHandle,
  ActionTitle: NodeActionTitle,
  FooterTitle: NodeFooterTitle,
  Wrapper: NodeWrapper,
  Title: NodeTitle,
  Scrollable: NodeScrollable,
  ValidationTooltip: NodeValidationTooltip,
}
