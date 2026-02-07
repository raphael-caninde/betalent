import { Card, CardTitle } from '@/core/ui/card';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export function SettingsTermsAndPolicies() {
  const { t } = useTranslation();

  return (
    <Card className="w-full">
      <CardTitle className="pb-8">
        {t('settings.termsAndPolicies.titlePage')}
      </CardTitle>
      <div className="flex items-center gap-1">
        <p className="font-jakarta font-normal text-neutral-100 ">
          {t('settings.termsAndPolicies.description')}
        </p>
        <Link
          target="_blank"
          to="/terms-of-use"
          className="font-jakarta font-normal text-neutral-100 underline"
          rel="noreferrer"
        >
          {t('settings.termsAndPolicies.terms')}
        </Link>
        <p className="font-jakarta font-normal text-neutral-100 ">
          {t('termsAndPolicies.and')}
        </p>
        <Link
          to="/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-jakarta font-normal text-neutral-100 underline"
        >
          {t('termsAndPolicies.policies')}
        </Link>
      </div>
    </Card>
  );
}
