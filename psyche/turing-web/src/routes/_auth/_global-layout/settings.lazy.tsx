import { SettingsProfileRegister } from '@/app/settings/ui/settings-profile-register';
// import { SettingsFaq } from '@/app/settings/ui/settings-faq';
// import { SettingsGeneral } from '@/app/settings/ui/settings-general';
import { SettingsTermsAndPolicies } from '@/app/settings/ui/settings-terms-and-policies';
import { Divider } from '@/core/ui/divider';
import { TitlePage } from '@/core/ui/title-page';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const Route = createLazyFileRoute('/_auth/_global-layout/settings')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  return (
    <>
      <TitlePage>{t('settings.settingTitle')}</TitlePage>
      <Divider className="mb-8 bg-neutral-500" />
      <div className="col flex flex-col gap-8 ">
        <SettingsProfileRegister />
        <SettingsTermsAndPolicies />
        {/* TODO: Seção geral ira ficar desativada no estágio inicial da aplicação */}
        {/* <SettingsGeneral /> */}

        {/* TODO: Seção de faq ira ficar desativada no estágio inicial da aplicação */}
        {/* <SettingsFaq /> */}
      </div>
    </>
  );
}
