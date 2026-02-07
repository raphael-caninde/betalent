import { useCanGoBack, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useGetTermsOfUse } from '../model/queries/use-get-terms-of-use';
import { TermsAndPoliciesTemplate } from './terms-and-policies-template';

export function TermsOfUse() {
  const { data, isLoading } = useGetTermsOfUse();
  const { t } = useTranslation();
  const canGoBack = useCanGoBack();
  const router = useRouter();

  return (
    <TermsAndPoliciesTemplate
      label={t('termsAndPolicies.termsPageTitle')}
      content={data}
      onBack={canGoBack ? () => router.history.back() : undefined}
      isLoading={isLoading}
    />
  );
}
