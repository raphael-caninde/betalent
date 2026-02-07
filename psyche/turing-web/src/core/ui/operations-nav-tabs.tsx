import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Link, useLocation } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const OperationsNavTabs = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const navigationItems = [
    { text: t('operations.insight.title'), path: '/operations/insights' },
    { text: t('operations.charts.title'), path: '/operations/charts' },
    { text: t('operations.maps.title'), path: '/operations/maps' },
  ];

  return (
    <nav className="col flex h-14 w-full max-w-[329px] gap-x-4 py-2 text-neutral-300 md:h-[59px]">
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
              'flex w-full max-w-[146px] items-center justify-center px-4 font-normal font-poppins text-sm md:text-base',
              { 'border-success-main border-b-2 text-neutral-100': isActive },
            )}
          >
            {text}
          </Link>
        );
      })}
    </nav>
  );
};
