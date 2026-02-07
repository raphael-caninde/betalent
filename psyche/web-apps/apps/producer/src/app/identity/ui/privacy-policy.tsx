import { useTranslation } from 'react-i18next';
import { useGetPrivacyPolicy } from '../model/queries/use-get-privacy-policy​';
import { PolicyTemplate } from './policy-template';

export function PrivacyPolicy() {
	const { data: privacyPolicy, isPending } = useGetPrivacyPolicy();
	const { t } = useTranslation();
	return (
		<PolicyTemplate
			label={t('auth.terms.privacy')}
			content={privacyPolicy}
			isLoading={isPending}
		/>
	);
}
