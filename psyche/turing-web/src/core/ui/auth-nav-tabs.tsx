import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Link, useLocation } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const AuthNavTabs = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const navigationItems = [
    { text: t('auth.login.title'), path: '/login' },
    { text: t('auth.register.title'), path: '/sign-up' },
  ];

  return (
    <nav className="flex h-14 w-full max-w-[329px] gap-x-4 rounded-full bg-neutral-850 p-2 text-neutral-0 md:h-[59px]">
      {navigationItems.map(({ text, path }) => {
        const isActive = location.pathname === path;
        return (
          <Link
            key={text}
            to={path}
            role="tab"
            aria-current={isActive ? 'page' : undefined}
            aria-selected={isActive}
            className={cx(
              'flex w-full max-w-[146px] items-center justify-center rounded-full px-4 font-normal font-poppins text-sm md:text-base',
              { 'bg-neutral-0 text-neutral-700': isActive },
            )}
          >
            {text}
          </Link>
        );
      })}
    </nav>
  );
};
