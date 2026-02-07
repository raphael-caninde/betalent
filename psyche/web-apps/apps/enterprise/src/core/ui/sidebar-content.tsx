import { Link, Outlet } from '@tanstack/react-router';
import { Clock } from 'ui/icons/clock.tsx';
import { LogOut } from 'ui/icons/log-out.js';
import { Divider } from './divider';
import { LogoMedium } from './icons/logo';
import { Pencil } from './icons/pencil';
import { SidebarTrigger } from './sidebar';
import { useSidebar } from './sidebar/use-sidebar';

export function SidebarContent() {
	const { open } = useSidebar();

	return (
		<div className="flex w-full">
			{!open && (
				<aside className="!border-neutral-0/5 flex h-full w-[--sidebar-width] flex-col rounded-tr-[30px] rounded-br-[30px] border bg-sidebar-gradient p-10">
					<SidebarTrigger className="cursor-pointer">
						<LogoMedium className="w-[45px] text-neutral-0" />
					</SidebarTrigger>

					<Divider className="my-16" />

					<div className="flex h-12 w-14 cursor-pointer items-center justify-center rounded-2xl border border-secondary-main bg-neutral-0/5 p-4 ">
						<Link to="/">
							<Pencil className="" />
						</Link>
					</div>

					<Divider className="my-6" />

					<div className="flex flex-1 flex-col items-center gap-6">
						<SidebarTrigger className="cursor-pointer rounded-none">
							<div className="cursor-pointer rounded-2xl border border-transparent p-4 hover:border-neutral-0/5 hover:bg-neutral-0/5">
								<Clock className="size-6 cursor-pointer text-secondary-light" />
							</div>
						</SidebarTrigger>
					</div>

					<Divider className="mb-7" />

					<div className="itens-center flex justify-center">
						<Link to="/logout">
							<LogOut className="w-[22px] text-secondary-light" />
						</Link>
					</div>
				</aside>
			)}
			<main className="h-full w-full">
				<Outlet />
			</main>
		</div>
	);
}
