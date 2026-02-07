import { Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import { SideBarFunnelBuilderOptions } from './funnel-builder'
import { SideBarIntegrationsOptions } from './integrations'
import { SideBarLeadsOptions } from './leads'
import { PlanCancellationOptions } from './plan-cancellation'
import { SideBarProductsOptions } from './products'
import { SideBarSalesOptions } from './sales'
import { SideBarSettingsOptions } from './settings'

export type SideBarButtonProps = {
  icon: React.ReactNode
  label: string
  isActive: boolean
  link: string
  disableLabel?: boolean
  disabled?: boolean
  callback?: () => void
}

function SideBarButton({
  label,
  icon,
  isActive,
  link,
  disableLabel,
  disabled,
  callback,
}: SideBarButtonProps) {
  return (
    <Link
      to={link}
      className="group flex w-full items-center gap-3 border-[#EDEEEF] border-t px-6 py-4 aria-disabled:bg-[#000000]/[2%] md:w-fit md:flex-col md:gap-2 md:border-none md:p-0"
      disabled={disabled}
      onClick={() => callback?.()}
    >
      <div
        className={cn(
          'backdrop-filter-16 flex h-[40px] w-[40px] flex-col items-center justify-center rounded-full border border-1 border-white bg-[#fcfcfc] fill-[#80838D] stroke-[#80838D] text-[#80838D] transition-all duration-300 ease-in-out group-hover:border-[#ffffff1f] group-hover:border-[1.5px] group-hover:bg-[#1C2024] group-hover:fill-[#FCFCFD] group-hover:stroke-[#FCFCFD] group-hover:text-[#FCFCFD] group-hover:shadow-fancy-neutral group-hove:stroke-[#FCFCFD]',
          {
            'border-[1.5px] md:border-[#ffffff1f] md:bg-[#1C2024] md:fill-[#FCFCFD] md:stroke-[#FCFCFD] md:text-[#FCFCFD] md:shadow-fancy-neutral':
              isActive,
          },
        )}
      >
        {icon}
      </div>

      {!disableLabel && (
        <p
          className={cn(
            'text-center font-inter font-medium text-[#131416] text-sm leading-[120%] transition-all duration-300 ease-in-out group-hover:text-[#1C2024] group-aria-disabled:text-[#DEE0E2] md:text-[#80838D] md:text-[10px]',
            { 'text-[#1C2024]': isActive },
          )}
        >
          {label}
        </p>
      )}
    </Link>
  )
}

function SideBarNav({
  options,
  isCancellation,
}: {
  options: SideBarButtonProps[]
  isCancellation?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)

  const { t: translations } = useTranslation()
  const t = translations('Cancellation', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const Trigger = useMemo(() => {
    const optionActive = options?.find((item) => item.isActive)

    return (
      <div className="relative flex w-full md:hidden">
        <button
          onClick={() => setIsOpen((prevState) => !prevState)}
          type="button"
          className="flex w-full items-center justify-between gap-2 bg-white p-6 md:hidden"
        >
          <div className="backdrop-filter-16 ] flex h-[40px] w-[40px] flex-col items-center justify-center rounded-full border-[#ffffff1f] border-[1.5px] bg-[#1C2024] fill-[#FCFCFD] stroke-[#FCFCFD] text-[#FCFCFD] transition-all duration-300 ease-in-out group-hover:border-[#ffffff1f] group-hover:border-[1.5px] group-hover:bg-[#1C2024] group-hover:fill-[#FCFCFD] group-hover:stroke-[#FCFCFD] group-hover:text-[#FCFCFD] group-hover:shadow-fancy-neutral group-hove:stroke-[#FCFCFD]">
            {optionActive?.icon}
          </div>

          <div className="flex flex-1 flex-col items-start">
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight transition-colors duration-300">
              {optionActive?.label}
            </span>
            <span className="font-bold font-plus-jakarta-sans text-[#131416] text-xl leading-tight transition-colors duration-300">
              {optionActive?.label}
            </span>
          </div>

          <Icons.NewCaret className="size-6 rotate-90 text-[#989EA4]" />
        </button>

        <div
          className={cn(
            'absolute top-full right-0 left-0 z-[98] hidden h-max w-full flex-col rounded-b-2xl bg-white shadow-md',
            {
              'flex [animation:_submenu-mobile_.35s_linear]': isOpen,
            },
          )}
        >
          {options.map(({ icon, isActive, label, link }) => (
            <SideBarButton
              key={label}
              icon={icon}
              isActive={isActive}
              label={label}
              link={link}
              disabled={isActive}
              callback={() => setIsOpen(false)}
            />
          ))}
        </div>
      </div>
    )
  }, [options?.find((item) => item.isActive), isOpen])

  if (isCancellation) {
    return (
      <aside className="flex w-full flex-col gap-10 md:w-[160px] md:min-w-[160px] md:items-center md:px-6 md:py-5">
        <Link
          className="hidden min-h-10 items-center gap-2 md:flex"
          to={`${orgSlug}/settings/profile/plans`}
        >
          <Icons.ArrowRightv2 className="rotate-180 stroke-[#1F2123]" />

          <div>
            <p>{t.backHome}</p>
            <Icons.ClickmaxV2 />
          </div>
        </Link>
      </aside>
    )
  }

  return (
    <aside className="flex w-full flex-col gap-10 md:w-[160px] md:min-w-[160px] md:items-center md:px-6 md:py-5">
      <Link className="hidden min-h-10 items-center md:flex" to={`${orgSlug}/creator/overview`}>
        <Icons.ClickmaxV2 />
      </Link>
      {Trigger}
      <nav className="hidden flex-col items-center gap-6 md:sticky md:top-4 md:flex">
        {options.map(({ icon, isActive, label, link }) => (
          <SideBarButton key={label} icon={icon} isActive={isActive} label={label} link={link} />
        ))}
      </nav>
    </aside>
  )
}

export function SideBar() {
  const {
    isWelcome,
    isCreator,
    isLeads,
    isIntegrations,
    isProducts,
    isSales,
    isCommunity,
    isSettings,
    isPageEditor,
    isFunnelEditor,
    isImport,
    isPlanCancellation,
  } = useRouterHook()

  if (isWelcome || isCommunity || isPageEditor || isFunnelEditor) {
    return <></>
  }

  if (isSettings) {
    return <SideBarNav options={SideBarSettingsOptions()} />
  }

  if (isIntegrations) {
    return <SideBarNav options={SideBarIntegrationsOptions()} />
  }

  if (isLeads) {
    return <SideBarNav options={SideBarLeadsOptions()} />
  }

  if (isSales) {
    return <SideBarNav options={SideBarSalesOptions()} />
  }

  if (isProducts) {
    return <SideBarNav options={SideBarProductsOptions()} />
  }

  if (isCreator) {
    return <SideBarNav options={SideBarFunnelBuilderOptions()} />
  }

  if (isImport) {
    return <SideBarNav options={[]} />
  }

  if (isPlanCancellation) {
    return <SideBarNav options={PlanCancellationOptions()} isCancellation />
  }

  return <></>
}

export function SideBarDesktop() {
  return (
    <div className="hidden md:flex">
      <SideBar />
    </div>
  )
}

export function SideBarMobile() {
  return (
    <div className="flex md:hidden">
      <SideBar />
    </div>
  )
}
