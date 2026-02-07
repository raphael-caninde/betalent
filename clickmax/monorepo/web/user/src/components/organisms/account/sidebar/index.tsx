import * as IconPhosphor from '@phosphor-icons/react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useLogoutMutation } from '@/services/user/use-user-mutations'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

export type SideBarButtonProps = {
  icon: React.ReactNode
  label: string
  isActive: boolean
  link: string
  disableLabel?: boolean
}

function SideBarButton({ label, icon, isActive, link, disableLabel }: SideBarButtonProps) {
  const Url = link.startsWith('http') ? 'a' : Link
  const props = link.startsWith('http') ? { href: link } : { to: link }

  return (
    <Url {...props} className="group flex w-fit items-center gap-2">
      <div
        className={cn(
          'fill-[#80838D] stroke-[#80838D] py-2 text-[#80838D] transition-all duration-300 ease-in-out group-hover:fill-[#1C2024] group-hover:stroke-[#1C2024] group-hover:text-[#1C2024] group-hove:stroke-[#1C2024]',
          {
            'fill-[#1C2024] stroke-[#1C2024] text-[#1C2024]': isActive,
          },
        )}
      >
        {icon}
      </div>

      {!disableLabel && (
        <p
          className={cn(
            'font-inter font-medium text-[#80838D] text-[10px] transition-all duration-300 ease-in-out group-hover:text-[#1C2024]',
            { 'text-[#1C2024]': isActive },
          )}
        >
          {label}
        </p>
      )}
    </Url>
  )
}

export function AccountSideBar() {
  const { t: translations } = useTranslation()
  const t = translations('Account', { returnObjects: true })

  const navigation = useNavigate()

  const { data } = useUserQuery()

  const { isAccountWallet, isAccountSeller, orgSlug } = useRouterHook()

  const { mutate: logout, isSuccess } = useLogoutMutation()

  useEffect(() => {
    if (isSuccess) {
      window.location.replace('/login')
    }
  }, [isSuccess, navigation])

  const options = [
    {
      icon: <IconPhosphor.CurrencyDollar width={16} height={16} />,
      label: t.Sidebar.myAccount,
      isActive: !isAccountWallet && !isAccountSeller,
      link: `/${orgSlug}/account`,
    },
    {
      icon: <IconPhosphor.Wallet width={16} height={16} />,
      label: t.Sidebar.wallet,
      isActive: isAccountWallet,
      link: `/${orgSlug}/account/wallet`,
    },
    {
      icon: <IconPhosphor.CreditCard width={16} height={16} />,
      label: t.Sidebar.seller,
      isActive: isAccountSeller,
      link: `/${orgSlug}/account/seller`,
    },
  ]

  return (
    <aside className="sticky top-0 hidden h-screen w-[240px] min-w-[240px] flex-col items-center justify-between p-4 md:flex md:px-6 md:py-10">
      <div className="flex w-full flex-col gap-10">
        <Icons.ClickmaxV2 className="m-auto" />

        <nav className="flex w-full flex-col justify-start">
          {options.map(({ icon, isActive, label, link }) => (
            <SideBarButton key={label} icon={icon} isActive={isActive} label={label} link={link} />
          ))}
        </nav>
      </div>
      <div className="flex w-full flex-col gap-4">
        <div className="flex max-h-[80px] gap-[10px]">
          <AvatarComponent
            src={data?.profile.imageUrl || ''}
            fallback={data?.profile.firstName[0] || ''}
            fallbackClassName="h-[32px] w-[32px]"
            delayMs={600}
            className="h-[32px] min-h-full w-[32px] min-w-[32px]"
          />
          <div className="flex flex-col justify-center">
            <p className="font-inter font-semibold text-[#131416] text-xs">
              {data?.profile.firstName} {data?.profile.lastName}
            </p>
          </div>
        </div>
        <hr className="text-[#80838D] text-[10px]" />
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between"
          onClick={() => logout()}
        >
          <p className="font-medium text-[#1F2123] text-xs">{t.Sidebar.exit}</p>
          <IconPhosphor.SignOut />
        </button>
      </div>
    </aside>
  )
}
