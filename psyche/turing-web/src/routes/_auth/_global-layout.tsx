import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { NavigationSidebar } from '@/core/ui/navigation-sidebar';
import { SidebarProvider } from '@/core/ui/sidebar';
import { Outlet, createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_auth/_global-layout')({
  component: RouteComponent,
});

function RouteComponent() {
  const sidebarName = 'navigation';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <SidebarProvider
        name={sidebarName}
        defaultOpen={false}
        open={sidebarOpen}
        width="17.625rem"
      >
        <NavigationSidebar
          onMouseEnter={() => setSidebarOpen(true)}
          onMouseLeave={() => setSidebarOpen(false)}
        />
      </SidebarProvider>

      <div
        className={cx(
          'container min-w-full bg-linear-to-bl from-neutral-600 to-70% to-neutral-900 py-14 pr-10 pl-[168px]',
          'xl:pr-10 xl:pl-[168px]',
          '2xl:pr-[104px] 2xl:pl-[208px]',
          '3xl:pr-[160px] 3xl:pl-[344px]',
          '4xl:pr-[480px] 4xl:pl-[568px]',
        )}
      >
        <Outlet />
      </div>
    </div>
  );
}
