import { useCanGoBack, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useGetPrivacyPolicy } from '../model/queries/use-get-privacy-policy';
import { TermsAndPoliciesTemplate } from './terms-and-policies-template';

export function PrivacyPolicy() {
  const { data, isLoading } = useGetPrivacyPolicy();
  const { t } = useTranslation();
  const canGoBack = useCanGoBack();
  const router = useRouter();

  return (
    <TermsAndPoliciesTemplate
      label={t('termsAndPolicies.policiesPageTitle')}
      content={data}
      onBack={canGoBack ? () => router.history.back() : undefined}
      isLoading={isLoading}
    />
  );
}
