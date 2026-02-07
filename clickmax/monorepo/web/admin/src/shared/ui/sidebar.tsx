import { Icons } from '@clickmax/ui'

import { Link } from '@tanstack/react-router'
import { cn } from '../lib/classnames'
import { useRouter } from '../lib/use-router'
import { ClickmaxV2, User } from './icons'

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
    <Url {...props} className="group flex w-fit flex-col items-center gap-2">
      <div
        className={cn(
          'backdrop-filter-16 ] flex h-[40px] w-[40px] flex-col items-center justify-center rounded-full border border-1 border-white bg-[#fcfcfc] fill-[#80838D] stroke-[#80838D] text-[#80838D] transition-all duration-300 ease-in-out group-hover:border-[#ffffff1f] group-hover:border-[1.5px] group-hover:bg-[#1C2024] group-hover:fill-[#FCFCFD] group-hover:stroke-[#FCFCFD] group-hover:text-[#FCFCFD] group-hover:shadow-fancy-neutral group-hove:stroke-[#FCFCFD]',
          {
            '!bg-[#1C2024] border-[#ffffff1f] border-[1.5px] bg-sidebar-button-gradient fill-[#FCFCFD] stroke-[#FCFCFD] text-[#FCFCFD] shadow-fancy-neutral':
              isActive,
          },
        )}
      >
        {icon}
      </div>

      {!disableLabel && (
        <p
          className={cn(
            'text-center font-inter font-medium text-[#80838D] text-[10px] transition-all duration-300 ease-in-out group-hover:text-[#1C2024]',
            { 'text-[#1C2024]': isActive },
          )}
        >
          {label}
        </p>
      )}
    </Url>
  )
}

const className = {
  'menu-link': 'shadow-custom-shadow rounded-full p-2 w-full',
  'menu-icons':
    'stroke-black-base h-6 min-h-[24px] w-6 min-w-[24px] transition-all duration-500 group-hover:!stroke-gray-700',
  activeLink: 'bg-black-base stroke-white text-white',
}

export const Sidebar = () => {
  const { isClients, isProducts, isProjects, isAccess } = useRouter()

  const menuItems = [
    {
      title: 'Produtos',
      link: '/products',
      icon: (
        <Icons.Dashboard
          className={cn(className['menu-icons'], {
            [className.activeLink]: isProducts,
          })}
        />
      ),
      active: isProducts,
    },
    {
      title: 'Moderação de afiliados',
      link: '/projects',
      icon: (
        <User
          className={cn(className['menu-icons'], {
            [className.activeLink]: isProjects,
          })}
        />
      ),
      active: isProjects,
    },
    {
      title: 'Clientes',
      link: '/clients',
      icon: (
        <Icons.Leads
          className={cn(className['menu-icons'], {
            [className.activeLink]: isClients,
          })}
        />
      ),
      active: isClients,
    },
    {
      title: 'Acesso',
      link: '/access',
      icon: (
        <Icons.Settings
          className={cn(className['menu-icons'], {
            [className.activeLink]: isAccess,
          })}
        />
      ),
      active: isAccess,
    },
  ]

  return (
    <div className="w-[160px] min-w-[160px] flex-col items-center gap-10 p-4 md:flex md:px-6 md:py-5">
      <a href="/products" className="flex justify-center">
        <ClickmaxV2 />
      </a>
      <nav className="flex flex-1 flex-col items-center gap-6">
        {menuItems.map((item, idx) => (
          <SideBarButton
            key={idx}
            icon={item.icon}
            isActive={item.active}
            label={item.title}
            link={item.link}
          />
        ))}

        <hr className="h-[2px] w-full bg-gray-400" />

        <SideBarButton
          key={'exit'}
          icon={<Icons.Close className="group-hover:stroke-white" />}
          isActive={false}
          label={'Sair'}
          link={import.meta.env.VITE_USER_BASE_URL}
        />
      </nav>
    </div>
  )
}
