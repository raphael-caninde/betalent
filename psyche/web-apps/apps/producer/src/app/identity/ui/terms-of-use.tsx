import { useTranslation } from 'react-i18next';
import { useGetTermsOfUse } from '../model/queries/use-get-terms-of-use​';
import { PolicyTemplate } from './policy-template';

export function TermsOfUse() {
	const { data: termsOfUse, isPending } = useGetTermsOfUse();
	const { t } = useTranslation();

	return (
		<PolicyTemplate
			label={t('auth.terms.use')}
			content={termsOfUse}
			isLoading={isPending}
		/>
	);
}
