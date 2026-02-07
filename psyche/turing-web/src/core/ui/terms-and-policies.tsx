import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const TermsAndPolicies = () => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center gap-1">
      <Link
        to="/terms-of-use"
        target="_blank"
        className="font-jakarta font-normal text-neutral-300 text-xs leading-[100%] tracking-[0.4px] underline"
      >
        {t('termsAndPolicies.terms')}
      </Link>
      <p className="font-jakarta font-normal text-neutral-400 text-xs leading-[100%] tracking-[0.4px]">
        {t('termsAndPolicies.and')}
      </p>
      <Link
        to="/privacy-policy"
        target="_blank"
        className="font-jakarta font-normal text-neutral-300 text-xs leading-[100%] tracking-[0.4px] underline"
      >
        {t('termsAndPolicies.policies')}
      </Link>
    </div>
  );
};
