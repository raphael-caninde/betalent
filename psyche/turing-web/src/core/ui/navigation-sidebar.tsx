import {
  RiMap2Line,
  RiSettings3Line,
  // RiInbox2Line,
  // RiErrorWarningLine,
  RiSparklingLine,
  // RiSettings3Line
} from '@remixicon/react';
import { Link, createLink } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { tv } from 'tailwind-variants';
import { Divider } from './divider';
import { RegularLogout } from './icons/regular-logout';
// import { RegularChartBar } from './icons/regular-chart-bar';
import { RegularUsers } from './icons/regular-users';
import { TuringBetaLogoBlue } from './icons/turing-beta-logo-blue';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarLink,
  SidebarMenu,
  SidebarMenuItem,
} from './sidebar';

const SidebarRouterLink = createLink(SidebarLink);

export function NavigationSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const { t } = useTranslation();

  const topMenuItems = [
    {
      name: t('sidebarMainMenu.operations'),
      icon: RiMap2Line,
      route: '/operations',
    },
    // { name: t('sidebarMainMenu.orders'), icon: RiInbox2Line, route: '/orders' },
    // { name: t('sidebarMainMenu.reports'), icon: RiErrorWarningLine, route: '/reports' },
    // { name: t('sidebarMainMenu.financial'), icon: RegularChartBar, route: '/financial' },
    {
      name: t('sidebarMainMenu.aiChat'),
      icon: RiSparklingLine,
      route: '/ai-chat',
    },
    {
      name: t('sidebarMainMenu.userManagement'),
      icon: RegularUsers,
      route: '/user-management',
    },
  ];

  const bottomMenuItems = [
    // {
    //   name: t('sidebarMainMenu.profile'),
    //   icon: RegularUser,
    //   route: '/profile',
    // },
    {
      name: t('sidebarMainMenu.settings'),
      icon: RiSettings3Line,
      route: '/settings',
    },
  ];

  const sidebarLink = tv({
    base: 'flex w-full border-transparent bg-transparent p-2 font-normal leading-[170%] transition-colors duration-200 hover:border-neutral-0 hover:bg-neutral-700',
    variants: {
      active: {
        true: 'border-neutral-0 bg-neutral-700',
      },
    },
  });

  return (
    <Sidebar
      side="left"
      fullyCollapsible={false}
      {...props}
      className="!bg-neutral-800 rounded-r-[30px] border border-neutral-400/20 bg-neutral-825"
    >
      <SidebarHeader>
        <Link to={'/'} className="overflow-hidden">
          <TuringBetaLogoBlue className="mt-8 min-w-[232px] max-w-full" />
        </Link>
      </SidebarHeader>

      <Divider className="mt-24 mb-6" />

      <SidebarContent className="flex flex-col">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {topMenuItems.map((item) => (
                <SidebarMenuItem key={item.route}>
                  <SidebarRouterLink
                    to={item.route}
                    icon={item.icon}
                    activeOptions={{ exact: false }}
                    activeProps={{
                      className: sidebarLink({ active: true }),
                    }}
                    className={sidebarLink()}
                  >
                    {item.name}
                  </SidebarRouterLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {bottomMenuItems.map((item) => (
                <SidebarMenuItem key={item.route}>
                  <SidebarRouterLink
                    to={item.route}
                    icon={item.icon}
                    activeOptions={{ exact: false }}
                    activeProps={{
                      className: sidebarLink({ active: true }),
                    }}
                    className={sidebarLink()}
                  >
                    {item.name}
                  </SidebarRouterLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <Divider className="mt-8 mb-6" />

      <SidebarFooter className="items-center p-0">
        <SidebarRouterLink
          to="/logout"
          icon={RegularLogout}
          className={sidebarLink()}
        >
          {t('sidebarMainMenu.logout')}
        </SidebarRouterLink>
      </SidebarFooter>
    </Sidebar>
  );
}
