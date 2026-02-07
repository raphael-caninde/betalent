import { Divider } from '@/core/ui/divider';
import { OperationsNavTabs } from '@/core/ui/operations-nav-tabs';
import { TitlePage } from '@/core/ui/title-page';
import {
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute(
  '/_auth/_global-layout/_operations/operations',
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/operations') {
      navigate({ to: '/operations/insights' });
    }
  }, [location.pathname, navigate]);

  return (
    <div className="w-full">
      <TitlePage className="col">{t('operations.title')}</TitlePage>
      <Divider className="mb-4 bg-neutral-500" />
      <OperationsNavTabs />
      <div className="mt-4">
        <Outlet />
      </div>
    </div>
  );
}
