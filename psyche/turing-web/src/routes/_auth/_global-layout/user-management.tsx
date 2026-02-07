import { UserManagementPage } from '@/app/user-management/ui/user-management-page';
import { TitlePage } from '@/core/ui/title-page';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/_auth/_global-layout/user-management')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();

  return (
    <div>
      <TitlePage>{t('sidebarMainMenu.userManagement')}</TitlePage>
      <hr className="border-neutral-500 pb-9" />

      <UserManagementPage />
    </div>
  );
}
