import { useLocation, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { cx } from 'ui/lib/tailwind-utils.ts';

export function AuthToggle() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const location = useLocation();

	return (
		<div className="flex w-full max-w-[329px] gap-x-4 rounded-full border border-neutral-700 bg-neutral-800 p-2 text-neutral-100 text-tt-heading-xs transition-colors">
			{[
				{ text: t('auth.login'), path: '/login' },
				{ text: t('auth.register'), path: '/sign-up' },
			].map(({ text, path }) => {
				const active = location.pathname === path;
				return (
					<button
						type="button"
						key={text}
						className={cx(
							'flex-1 cursor-pointer rounded-full px-4 py-2 transition-colors',
							{
								'bg-primary-main text-neutral-700': active,
							},
						)}
						onClick={() => navigate({ to: path, search: location.search })}
					>
						{text}
					</button>
				);
			})}
		</div>
	);
}
