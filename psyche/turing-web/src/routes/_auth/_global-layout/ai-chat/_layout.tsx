import { useAiChat } from '@/app/chat/model/use-ai-chat';
import { ChatSidebar } from '@/app/chat/ui/chat-sidebar';
import { ChatTemplate } from '@/app/chat/ui/chat-template';
import { storage } from '@/core/infra/storage';
import { Message } from '@/core/ui/icons/message';
import { Plus } from '@/core/ui/icons/plus';
import { SidebarProvider, SidebarTrigger } from '@/core/ui/sidebar';
import { createFileRoute, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/_auth/_global-layout/ai-chat/_layout')({
  component: RouteComponent,
});

export function RouteComponent() {
  const { t } = useTranslation();

  const { id } = useParams({ strict: false }) as { id?: string };

  const { messages, sendMessage, resetChatIa } = useAiChat(id);

  const sidebarName = 'chat';
  const defaultOpen =
    storage.getItem(`${sidebarName}-sidebar:state`) === 'true';

  return (
    <SidebarProvider
      name={sidebarName}
      defaultOpen={defaultOpen}
      className="col h-full w-full flex-col items-center"
    >
      <div className="mb-5 flex w-full max-w-[1024px] items-center justify-end gap-4">
        <button
          type="button"
          onClick={resetChatIa}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-4xl border border-neutral-400/20 bg-gradient-to-r from-white/10 via-transparent to-neutral-400/6 px-3 py-2"
        >
          <Plus className="size-4 text-neutral-100" />
          <span className="text-body-sm text-neutral-100">
            {t('chat.newChat')}
          </span>
        </button>

        <SidebarTrigger>
          <div className="!text-neutral-100 flex cursor-pointer items-center justify-center gap-2 rounded-4xl border border-neutral-400/20 bg-gradient-to-r from-white/10 via-transparent to-neutral-400/6 px-3 py-2">
            <Message className="size-4 text-neutral-100" />
            <span className="text-body-sm">{t('chat.history')}</span>
          </div>
        </SidebarTrigger>
      </div>

      <div className="flex w-full flex-1 flex-col overflow-hidden">
        <main className="flex h-full w-full items-end justify-center">
          <ChatTemplate messages={messages} sendMessage={sendMessage} />
          <ChatSidebar />
        </main>
      </div>
    </SidebarProvider>
  );
}
