import { chatService } from '@/app/chat/infra/chat-service';
import type { ChatHistoric } from '@/app/chat/model/chat-historic';
import { useInfiniteQuery } from '@tanstack/react-query';
import { createLink } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInView } from 'react-intersection-observer';
import { Divider } from './divider';
import { Close } from './icons/close';
import { DocumentClock } from './icons/document-clock';
import { Funnel } from './icons/funnel';
import { Input } from './input';
import {
  Sidebar,
  SidebarContent,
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
      className="!border-neutral-0/5 rounded-tl-[30px] rounded-bl-[30px] border bg-neutral-950 p-7"
    >
      <SidebarHeader>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col items-center">
            <div className="flex w-full items-center justify-between">
              <h2 className="w-full text-2xl">{t('chat.history')}</h2>
              <SidebarTrigger>
                <Close className="size-5 cursor-pointer text-neutral-100" />
              </SidebarTrigger>
            </div>
            <Divider className="mt-7 mb-6" />

            <div className="flex w-full items-center gap-4">
              <Input
                type="text"
                icon={<Search className="size-5 shrink-0" aria-hidden="true" />}
                placeholder={t('chat.search')}
                className=""
                inputClassName="bg-neutral-800 border border-neutral-700"
                onChange={(e) => setSearchQuery(e.target.value)}
                disableFloatingLabel={true}
                iconPosition="right"
              />
              <Funnel className="size-8 text-neutral-100" />
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>

      <SidebarContent className="scrollbar-hidden">
        {Object.entries(filteredHistoric || {}).map(([title, items]) => (
          <SidebarGroup key={title}>
            <SidebarHeader>
              <h2 className="text-body-sm text-neutral-0">{title}</h2>
            </SidebarHeader>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarRouterLink
                    to="/ai-chat/$id"
                    params={{ id: item.id }}
                    activeProps={{ 'data-active': true }}
                    className="justify-start gap-2"
                    icon={DocumentClock}
                  >
                    {item.name}
                  </SidebarRouterLink>
                </SidebarMenuItem>
              ))}
              <div ref={ref} />
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <Divider className="mt-[1px] mb-6 w-full" />
    </Sidebar>
  );
}
