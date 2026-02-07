import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { storage } from '@/core/infra/storage';
import { RiLoader2Fill } from '@remixicon/react';
import {
	Outlet,
	createFileRoute,
	useLocation,
	useNavigate,
} from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/_unauth')({
	component: () => {
		const { data } = useGetMeQuery();
		const navigate = useNavigate();
		const location = useLocation();
		const fromSignUp = location.pathname === '/sign-up';

		useEffect(() => {
			if (data) {
				navigate({
					to: fromSignUp ? '/onboarding' : '/',
				});
			}
		}, [data, navigate, fromSignUp]);

		if (data || storage.getItem('token'))
			return (
				<div className="fixed inset-0 flex h-screen w-full items-center justify-center bg-auto">
					<RiLoader2Fill
						className="size-10 shrink-0 animate-spin text-primary-main"
						aria-hidden="true"
					/>
				</div>
			);
		return <Outlet />;
	},
});
