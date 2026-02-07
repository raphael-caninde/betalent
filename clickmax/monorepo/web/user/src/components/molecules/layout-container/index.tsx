import { Link } from '@tanstack/react-router'
import { Fragment } from 'react/jsx-runtime'
import { cn } from '@/shared/lib/classnames'

interface BreadcrumbItem {
  icon?: React.ReactNode
  label?: string
  link?: string
}

interface LayoutContainerProps {
  title?: React.ReactNode | string
  description?: React.ReactNode | string
  children: React.ReactNode
  breadcrumb?: BreadcrumbItem[]
  buttonChildren?: React.ReactNode
  classNameTitle?: string
  className?: string
}

export default function LayoutContainer({
  title,
  description,
  buttonChildren,
  children,
  breadcrumb,
  className,
  classNameTitle,
}: LayoutContainerProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-5 border border-transparent p-6 backdrop-blur-[10px] [background:_linear-gradient(rgba(255,_255,_255,_0.48),_rgba(255,_255,_255,_0.48))_padding-box,_linear-gradient(180deg,_rgba(255,_255,_255,_0.48)_0%,_rgba(255,_255,_255,_0.00)_100%)_border-box] sm:rounded-3xl sm:p-10',
        className,
      )}
    >
      <div className="hidden flex-col gap-2 sm:gap-1 md:flex">
        {breadcrumb?.length && (
          <div className="flex w-full flex-wrap items-center gap-1.5 stroke-[#60646C] md:gap-3">
            {breadcrumb?.map((item, index) => (
              <Fragment key={item.link}>
                <Link to={item.link}>
                  <div className="flex items-center gap-2">
                    {item?.icon}
                    {!(breadcrumb.length > 1 && index === 0) && (
                      <span
                        className={cn(
                          'font-inter font-normal text-[#989EA4] text-xs leading-normal',
                          breadcrumb.length - 1 === index && 'font-semibold text-[#697077]',
                        )}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>
                </Link>
                {breadcrumb.length - 1 !== index && (
                  <span className="font-inter font-normal text-[#DEE0E2] text-xs leading-normal">
                    {'/'}
                  </span>
                )}
              </Fragment>
            ))}
          </div>
        )}
        <div className="flex w-full flex-col flex-wrap items-start justify-between gap-4 sm:flex-row sm:items-center sm:gap-2 md:min-h-[57px]">
          <div className="flex flex-col items-start gap-2">
            {typeof title === 'string' ? (
              <p
                className={cn(
                  'font-bold font-plus-jakarta-sans text-[#1C2024] text-xl md:text-3xl',
                  classNameTitle,
                )}
              >
                {title}
              </p>
            ) : (
              title
            )}

            {description && (
              <p className="font-inter font-normal text-[#828282] text-xs leading-tight md:text-sm">
                {description}
              </p>
            )}
          </div>

          {buttonChildren}
        </div>
      </div>
      <div className="hidden h-[1px] w-full bg-[#edefef] md:flex" />
      {children}
    </div>
  )
}
