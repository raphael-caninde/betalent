import { useTranslation } from 'react-i18next';
import { LogoBeta } from 'ui/icons/logo.tsx';

export function AuthTopSection() {
	const { t } = useTranslation();

	return (
		<div className="mb-10 flex w-full flex-col items-center justify-center">
			<LogoBeta className="mb-4" />

			<h1 className="p-4 text-center text-neutral-100 text-tt-heading-sm">
				{t('auth.title')}
			</h1>

			<p className="text-center text-neutral-100 text-tt-body-lg tracking-[0.4px]">
				{t('auth.description')}
			</p>
		</div>
	);
}
