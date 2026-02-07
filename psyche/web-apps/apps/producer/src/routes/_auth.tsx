import { storage } from '@/core/infra/storage';
import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth')({
	beforeLoad: ({ context, location }) => {
		if (!context.user || !storage.getItem('token')) {
			throw redirect({
				to: '/login',
				search: {
					redirect: location.href,
				},
			});
		}
	},
	component: () => {
		return (
			<div className="w-full">
				<main className="w-full">
					<Outlet />
				</main>
			</div>
		);
	},
});
