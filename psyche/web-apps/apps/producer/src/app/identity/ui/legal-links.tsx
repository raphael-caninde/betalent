import { useTranslation } from 'react-i18next';

export function LegalLinks() {
	const { t } = useTranslation();

	return (
		<div className="flex items-center justify-center gap-1 text-body-caption leading-[100%] tracking-[0.4px]">
			<a href="/terms-of-use" className="text-neutral-300 underline">
				{t('auth.terms.use')}
			</a>
			<p className="text-neutral-300">{t('auth.terms.and')}</p>
			<a href="/privacy-policy" className="text-neutral-300 underline">
				{t('auth.terms.privacy')}
			</a>
		</div>
	);
}
