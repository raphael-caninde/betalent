import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export function AuthTabs() {
	const { t } = useTranslation();

	return (
		<div className="flex w-full max-w-[329px] gap-2 rounded-full border border-neutral-700 bg-neutral-800 p-2 font-normal font-titillium text-neutral-100 leading-[100%] tracking-[0.4px] transition-colors">
			{[
				{ text: t('auth.login.title'), path: '/login' },
				{ text: t('auth.register.title'), path: '/sign-up' },
			].map(({ text, path }) => {
				return (
					<Link
						to={path}
						key={text}
						activeProps={{
							className: 'bg-primary-main !text-neutral-900',
						}}
						className="flex-1 cursor-pointer rounded-full px-4 py-2 text-center text-neutral-100 text-tt-heading-xs transition-colors"
					>
						{text}
					</Link>
				);
			})}
		</div>
	);
}
