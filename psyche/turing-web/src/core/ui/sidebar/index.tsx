import { storage } from '@/core/infra/storage';
import { useIsMobile } from '@/core/lib/hooks/use-is-mobile';
import { cx, focusRing } from '@/core/lib/tailwind/tailwind-utils';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from '@/core/ui/drawer';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import { RiCloseLine } from '@remixicon/react';
import * as React from 'react';
import { Button } from '../button';
import { SidebarContext, useSidebar } from './use-sidebar';

const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'> & {
    name: string;
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    width?: string;
  }
>(
  (
    {
      name,
      defaultOpen = true,
      open: openProp,
      onOpenChange: setOpenProp,
      width = '28rem',
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const isMobile = useIsMobile();
    const [openMobile, setOpenMobile] = React.useState(false);

    const [_open, _setOpen] = React.useState(defaultOpen);
    const open = openProp ?? _open;
    const setOpen = React.useCallback(
      (value: boolean | ((value: boolean) => boolean)) => {
        const openState = typeof value === 'function' ? value(open) : value;
        if (setOpenProp) {
          setOpenProp(openState);
        } else {
          _setOpen(openState);
        }
        storage.setItem(`${name}-sidebar:state`, `${openState}`);
      },
      [setOpenProp, open, name],
    );

    const toggleSidebar = React.useCallback(() => {
      return isMobile
        ? setOpenMobile((open) => !open)
        : setOpen((open) => !open);
    }, [isMobile, setOpen]);

    const state = open ? 'expanded' : 'collapsed';

    const contextValue = React.useMemo<SidebarContext>(
      () => ({
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }),
      [state, open, setOpen, isMobile, openMobile, toggleSidebar],
    );

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          style={
            {
              '--sidebar-width': width,
              ...style,
            } as React.CSSProperties
          }
          className={cx('flex w-full bg-transparent', className)}
          ref={ref}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    );
  },
);
SidebarProvider.displayName = 'SidebarProvider';

type SidebarProps = React.ComponentProps<'div'> & {
  side?: 'left' | 'right';
  fullyCollapsible?: boolean;
};

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    { className, children, side = 'left', fullyCollapsible = false, ...props },
    ref,
  ) => {
    const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

    const isLeftSide = side === 'left';
    const isCollapsed = state === 'collapsed';

    if (isMobile) {
      return (
        <Drawer open={openMobile} onOpenChange={setOpenMobile} {...props}>
          <DrawerContent
            // data-sidebar="sidebar"
            // data-mobile="true"
            className="bg-gray-50 p-0 text-gray-900"
          >
            <VisuallyHidden.Root>
              <DrawerTitle>Sidebar</DrawerTitle>
            </VisuallyHidden.Root>
            <div className="relative flex h-full w-full flex-col">
              <DrawerClose className="self-end" asChild>
                <Button
                  variant="ghost"
                  className="!p-2 text-gray-300 hover:text-gray-50"
                >
                  <RiCloseLine className="size-5 shrink-0" aria-hidden="true" />
                </Button>
              </DrawerClose>
              {children}
            </div>
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <div
        ref={ref}
        className="group peer hidden md:block"
        data-state={state}
        data-collapsible={isCollapsed}
      >
        <div
          style={{
            width:
              fullyCollapsible || !isCollapsed
                ? 'var(--sidebar-width)'
                : '6.3rem',
          }}
          className={cx(
            'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) border-gray-800 px-6 py-10 transition-[left,right,width] duration-150 ease-in-out will-change-transform md:flex',
            isLeftSide
              ? cx(
                  'left-0 border-r',
                  isCollapsed &&
                    fullyCollapsible &&
                    'left-[calc(var(--sidebar-width)*-1)]',
                )
              : cx(
                  'right-0 border-l',
                  isCollapsed &&
                    fullyCollapsible &&
                    'right-[calc(var(--sidebar-width)*-1)]',
                ),
            className,
          )}
          {...props}
        >
          <div data-sidebar="sidebar" className="flex h-full w-full flex-col">
            {children}
          </div>
        </div>
      </div>
    );
  },
);
Sidebar.displayName = 'Sidebar';

const SidebarTrigger = React.forwardRef<
  React.ComponentRef<'button'>,
  React.ComponentPropsWithRef<'button'>
>(({ className, onClick, children, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      ref={ref}
      data-sidebar="trigger"
      className={cx('group inline-flex rounded-md', className, focusRing)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      {children}
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  );
});
SidebarTrigger.displayName = 'SidebarTrigger';

const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-sidebar="footer"
      className={cx('flex flex-col gap-2 p-3', className)}
      {...props}
    />
  );
});
SidebarFooter.displayName = 'SidebarFooter';

const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-sidebar="content"
      className={cx(
        'flex min-h-0 flex-1 flex-col gap-2 overflow-auto',
        className,
      )}
      {...props}
    />
  );
});
SidebarContent.displayName = 'SidebarContent';

const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-sidebar="header"
      className={cx('mb-4 flex flex-col', className)}
      {...props}
    />
  );
});
SidebarHeader.displayName = 'SidebarHeader';

const SidebarLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentProps<'a'> & {
    children: React.ReactNode;
    icon?: React.ElementType;
    isActive?: boolean;
    notifications?: number | boolean;
    'data-active'?: boolean;
  }
>(({ children, isActive, icon, notifications, className, ...props }, ref) => {
  const Icon = icon;

  return (
    <a
      ref={ref}
      aria-current={isActive ? 'page' : undefined}
      data-active={isActive}
      className={cx(
        'flex items-center justify-between rounded-2xl border border-neutral-400/20 bg-neutral-100/5 p-4',
        'text-heading-xs text-neutral-100 sm:text-body-sm',
        'data-[active=true]:pointer-events-none data-[active=true]:border-secondary-main data-[active=true]:text-secondary-main',
        'data-[active=true]:shadow',
        focusRing,
        className,
      )}
      {...props}
    >
      {Icon ? (
        <div className="flex w-full items-center gap-x-2.5 overflow-hidden">
          <Icon
            className={cx('size-8 shrink-0', {
              'text-secondary-main': props['data-active'],
              'text-secondary-light': !props['data-active'],
            })}
            aria-hidden="true"
          />
          <span className="block truncate">{children}</span>
        </div>
      ) : (
        children
      )}

      {notifications && (
        <span className="inline-flex size-5 items-center justify-center rounded bg-blue-500/10 font-medium text-blue-500 text-sm sm:text-xs">
          {notifications}
        </span>
      )}
    </a>
  );
});
SidebarLink.displayName = 'SidebarLink';

const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      data-sidebar="group"
      className={cx('relative flex w-full min-w-0 flex-col', className)}
      {...props}
    />
  );
});
SidebarGroup.displayName = 'SidebarGroup';

const SidebarGroupContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<'div'>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-sidebar="group-content"
    className={cx('w-full text-sm', className)}
    {...props}
  />
));
SidebarGroupContent.displayName = 'SidebarGroupContent';

const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    data-sidebar="menu"
    className={cx('flex w-full min-w-0 flex-col gap-2', className)}
    {...props}
  />
));
SidebarMenu.displayName = 'SidebarMenu';

const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ ...props }, ref) => <li ref={ref} {...props} />);
SidebarMenuItem.displayName = 'SidebarMenuItem';

const SidebarSubLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentProps<'a'> & {
    children: React.ReactNode;
    isActive?: boolean;
  }
>(({ isActive, children, className, ...props }, ref) => {
  return (
    <a
      ref={ref}
      aria-current={isActive ? 'page' : undefined}
      data-active={isActive}
      className={cx(
        'relative flex gap-2 rounded-md py-1.5 pr-3 pl-9 text-base transition sm:text-sm',
        'text-gray-400 hover:text-gray-50',
        'data-[active=true]:rounded data-[active=true]:bg-gray-900 data-[active=true]:text-blue-500 data-[active=true]:shadow data-[active=true]:ring-1 data-[active=true]:ring-gray-800',
        focusRing,
      )}
      {...props}
    >
      {isActive && (
        <div
          className="-translate-y-1/2 absolute top-1/2 left-4 h-5 w-px bg-blue-500"
          aria-hidden="true"
        />
      )}
      {children}
    </a>
  );
});
SidebarSubLink.displayName = 'SidebarSubLink';

const SidebarMenuSub = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    data-sidebar="menu-sub"
    className={cx('relative space-y-1 border-transparent border-l', className)}
    {...props}
  />
));
SidebarMenuSub.displayName = 'SidebarMenuSub';

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarLink,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarProvider,
  SidebarSubLink,
  SidebarTrigger,
};
