import { chatService } from '@/app/chat/infra/chat-service';
import { ChatMenu } from '@/app/chat/ui/chat-menu';
import i18n from '@/core/lib/i18n';
import { RiLoader2Fill } from '@remixicon/react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { createLazyFileRoute } from '@tanstack/react-router';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import type { ChatHistory } from 'shared/models/chat.js';
import { formatDate } from 'shared/utils/date.js';
import { ArrowLeft } from 'ui/icons/arrow-left.tsx';
import { DocumentClock } from 'ui/icons/document-clock.tsx';
import { cx } from 'ui/lib/tailwind-utils.js';

export const Route = createLazyFileRoute('/_auth/ai-chat/history')({
	component: RouteComponent,
});

function RouteComponent() {
	const { ref: loaderRef, inView } = useInView({ threshold: 0.5 });
	const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
	const navigate = useNavigate();
	const { t } = useTranslation();

	const staticSectionTitles = ['Today', 'Yesterday', 'This Week', 'This Month'];

	const isItemExpanded = (chatId: string) => expandedItemId === chatId;

	const toggleItemExpansion = (chatId: string) => {
		isItemExpanded(chatId)
			? setExpandedItemId(null)
			: setExpandedItemId(chatId);
	};

	const {
		data: historyPages,
		fetchNextPage,
		error,
		isLoading,
	} = useInfiniteQuery({
		queryKey: ['history'],
		queryFn: ({ pageParam }) =>
			chatService.getGroupedHistory({ page: pageParam, perPage: 10 }),
		getNextPageParam: (lastPage) => {
			if (!lastPage.pagination) return undefined;
			return lastPage.pagination.totalPages === lastPage.pagination.currentPage
				? undefined
				: lastPage.pagination.currentPage + 1;
		},
		initialPageParam: 1,
	});

	const history = historyPages?.pages.reduce<Record<string, ChatHistory[]>>(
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

	useEffect(() => {
		if (inView) {
			fetchNextPage();
		}
	}, [inView, fetchNextPage]);

	return (
		<main className="flex min-h-screen w-full flex-col items-center bg-[#0A0615] p-8">
			<div className="fixed flex w-[calc(100%-48px)] max-w-[744px] items-center justify-between">
				<div className="flex items-center gap-2">
					<ArrowLeft
						width={24}
						height={24}
						onClick={() => window.history.back()}
						role="button"
						aria-label={t('aiChatHistory.backButtonAriaLabel')}
						className="cursor-pointer stroke-secondary-light text-secondary-light "
					/>

					<h1 className="text-secondary-light text-tt-subtitle-lg ">
						{t('aiChatHistory.title')}
					</h1>
				</div>

				<ChatMenu />
			</div>

			<section className="mt-28 w-full max-w-[744px]">
				{error && (
					<p className="text-center text-secondary-light text-tt-heading-sm">
						{t('aiChatHistory.error')}
					</p>
				)}

				{history ? (
					Object.entries(history).map(([sectionTitle, chats]) => (
						<div key={sectionTitle} className="mb-6 flex w-full flex-col">
							<h2 className="mb-4 text-secondary-light text-tt-heading-sm capitalize ">
								{staticSectionTitles.includes(sectionTitle)
									? t(`aiChatHistory.${sectionTitle}`)
									: formatDate(sectionTitle, 'MMMM yyyy', i18n.language)}
							</h2>

							<ul className="flex w-full flex-col gap-2">
								{chats.map((chat) => (
									<li
										key={chat.id}
										className="flex h-fit items-center justify-between gap-2 rounded-2xl border border-neutral-700 bg-neutral-800 p-4 transition-transform duration-300"
									>
										<DocumentClock
											width={16}
											height={16}
											className="self-start text-secondary-light"
										/>

										<div className="flex w-full flex-col">
											<p className="mb-1 text-body-sm text-secondary-light ">
												{chat.name}
											</p>

											<p
												className={cx(
													'text-body-caption text-neutral-400 text-sm ',
													isItemExpanded(chat.id)
														? 'mb-4 line-clamp-3'
														: 'mb-0 line-clamp-1',
												)}
											>
												{chat.subtitle}
											</p>

											{isItemExpanded(chat.id) && (
												<button
													type="button"
													onClick={() =>
														navigate({
															to: `/ai-chat/${chat.id}`,
															replace: true,
														})
													}
													className="cursor-pointer self-start text-body-sm text-secondary-light underline"
												>
													{t('aiChatHistory.seeMore')}
												</button>
											)}
										</div>

										<ArrowLeft
											width={12}
											height={12}
											onClick={() => toggleItemExpansion(chat.id)}
											role="button"
											aria-label={
												isItemExpanded(chat.id)
													? t('expandedChatButtonAriaLabel')
													: t('collapsedChatButtonAriaLabel')
											}
											className={cx(
												'cursor-pointer self-start stroke-secondary-light text-secondary-light transition-transform duration-300',
												isItemExpanded(chat.id) ? 'rotate-90' : 'rotate-180',
											)}
										/>
									</li>
								))}
							</ul>
						</div>
					))
				) : (
					<p className="text-center text-secondary-light text-tt-heading-sm ">
						{t('aiChatHistory.emptyHistory')}
					</p>
				)}

				{!isLoading && <div ref={loaderRef} className="min-h-10 w-full" />}

				{isLoading && (
					<RiLoader2Fill
						className="size-5 w-full shrink-0 animate-spin self-center text-primary-main"
						aria-hidden="true"
					/>
				)}
			</section>
		</main>
	);
}
