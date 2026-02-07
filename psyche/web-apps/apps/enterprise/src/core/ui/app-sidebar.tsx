import { chatService } from '@/app/chat/infra/chat-service';
import type { ChatHistoric } from '@/app/chat/model/chat-historic';
import { RiSearchLine } from '@remixicon/react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Link, createLink } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft } from 'ui/icons/arrow-left.tsx';
import { Clock } from 'ui/icons/clock.js';
import { DocumentClock } from 'ui/icons/document-clock.tsx';
import { LogOut } from 'ui/icons/log-out.js';
import { Input } from 'ui/input/index.tsx';
import { Divider } from './divider';
import { LogoTuringBeta } from './icons/logo';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarHeader,
	SidebarLink,
	SidebarMenu,
	SidebarMenuItem,
	SidebarTrigger,
} from './sidebar';

const SidebarRouterLink = createLink(SidebarLink);

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { t } = useTranslation();

	const [searchQuery, setSearchQuery] = useState('');
	const { ref, inView } = useInView();

	const { data: historicPages, fetchNextPage } = useInfiniteQuery({
		queryKey: ['historic'],
		queryFn: ({ pageParam }) =>
			chatService.getGroupedHistoric({ page: pageParam, perPage: 20 }),
		getNextPageParam: (lastPage) => {
			if (!lastPage.pagination) return undefined;
			return lastPage.pagination.totalPages === lastPage.pagination.currentPage
				? undefined
				: lastPage.pagination.currentPage + 1;
		},
		initialPageParam: 1,
	});

	const historic = historicPages?.pages.reduce<Record<string, ChatHistoric[]>>(
		(acc, page) => {
			for (const [title, items] of Object.entries(page.data)) {
				if (!acc[title]) {
					acc[title] = [];
				}
				acc[title].push(...items);
			}
			return acc;
		},
		{},
	);

	const filteredHistoric = useMemo(() => {
		if (!searchQuery) return historic;

		return Object.entries(historic || {}).reduce(
			(acc, [title, items]) => {
				const filteredItems = items.filter((item) =>
					item.name.toLowerCase().includes(searchQuery.toLowerCase()),
				);
				if (filteredItems.length > 0) {
					acc[title] = filteredItems;
				}
				return acc;
			},
			{} as Record<string, ChatHistoric[]>,
		);
	}, [searchQuery, historic]);

	useEffect(() => {
		if (inView) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage]);

	return (
		<Sidebar
			{...props}
			className="!border-neutral-0/5 rounded-tr-[30px] rounded-br-[30px] border bg-sidebar-gradient p-10"
		>
			<SidebarHeader>
				<SidebarTrigger className="cursor-pointer">
					<LogoTuringBeta className="w-full max-w-[234px]" />
				</SidebarTrigger>

				<Divider className="mt-14 mb-16" />

				<SidebarGroup>
					<SidebarGroupContent className="flex flex-col items-center gap-2">
						<SidebarTrigger className="w-full cursor-pointer">
							<div className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-neutral-0/20 bg-neutral-0/5 px-4 py-3">
								<ArrowLeft className="size-4 text-neutral-100" />
								<div className="flex items-center gap-2">
									<Clock className="size-5 text-secondary-light" />
									<span className="text-secondary-light text-sm">
										{t('chat.history')}
									</span>
								</div>
							</div>
						</SidebarTrigger>

						<Input
							type="text"
							icon={
								<RiSearchLine className="size-5 shrink-0" aria-hidden="true" />
							}
							placeholder={t('chat.searchForChat')}
							className="[&>input]:sm:py-1.5"
							inputClassName="bg-neutral-0/5 border border-neutral-0/5 "
							onChange={(e) => setSearchQuery(e.target.value)}
							disableFloatingLabel={true}
						/>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarHeader>

			<SidebarContent className="scrollbar-chat pr-4">
				{Object.entries(filteredHistoric || {}).map(([title, items]) => (
					<SidebarGroup key={title}>
						<SidebarHeader>
							<h2 className="text-secondary-light text-tt-heading-xs">
								{title}
							</h2>
						</SidebarHeader>
						<SidebarMenu>
							{items.map((item) => (
								<SidebarMenuItem key={item.id}>
									<SidebarRouterLink
										to="/$id"
										params={{ id: item.id }}
										activeProps={{ 'data-active': true }}
										className="justify-start gap-2 truncate"
										icon={DocumentClock}
									>
										<span className="truncate text-body-caption">
											{item.name}
										</span>
									</SidebarRouterLink>
								</SidebarMenuItem>
							))}
							<div ref={ref} />
						</SidebarMenu>
					</SidebarGroup>
				))}
			</SidebarContent>

			<Divider className="mt-[1px] mb-6 w-[86%]" />

			<SidebarFooter className="items-center gap-4 p-0">
				<Link
					to="/logout"
					className="flex w-full items-center gap-3 px-4 py-3.5"
				>
					<LogOut className="w-[22px] text-secondary-light" />
					<span className="text-body-sm text-secondary-light">Log Out</span>
				</Link>
			</SidebarFooter>
		</Sidebar>
	);
}
