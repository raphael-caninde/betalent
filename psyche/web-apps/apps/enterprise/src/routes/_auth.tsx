import { storage } from '@/core/infra/storage';
import { AppSidebar } from '@/core/ui/app-sidebar';
import { SidebarProvider } from '@/core/ui/sidebar';
import { SidebarContent } from '@/core/ui/sidebar-content';
import { createFileRoute, redirect } from '@tanstack/react-router';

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
		const defaultOpen = storage.getItem('sidebar:state') === 'true';

		return (
			<SidebarProvider
				defaultOpen={defaultOpen}
				className="bg-gradient-primary"
			>
				<AppSidebar />
				<SidebarContent />
			</SidebarProvider>
		);
	},
});
