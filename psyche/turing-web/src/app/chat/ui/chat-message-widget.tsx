import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { LogoShort } from '@/core/ui/icons/logo';
import { useTranslation } from 'react-i18next';
import Markdown from 'react-markdown';
import type { ChatMessage } from '../model/chat-message';

interface ChatMessageProps {
  message: ChatMessage;
}

export function QuestionChatMessageWidget({ message }: ChatMessageProps) {
  const { data: user } = useGetMeQuery();

  if (!user) {
    return null;
  }

  return (
    <p className="flex max-w-[500px] items-center justify-center gap-3 self-end rounded-2xl border border-neutral-0/20 px-5 py-2.5 text-body-sm text-secondary-light">
      <span
        className="flex size-6 shrink-0 items-center justify-center rounded-full border border-neutral-100 bg-neutral-100 text-body-nano text-neutral-1000 uppercase"
        aria-hidden="true"
      >
        {user.initials}
      </span>
      {message.message}
    </p>
  );
}

export function AnswerChatMessageWidget({ message }: ChatMessageProps) {
  const { t } = useTranslation();

  return (
    <div className="flex gap-4 self-center">
      {(() => {
        if (message.isLoading) {
          return (
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 animate-bounce rounded-full bg-neutral-300" />
              <div className="animation-delay-200 h-3 w-3 animate-bounce rounded-full bg-neutral-300" />
              <div className="animation-delay-400 h-3 w-3 animate-bounce rounded-full bg-neutral-300" />
            </div>
          );
        }
        if (message.error) {
          return <p>{t('chat.answerChatMessage.messageError')}</p>;
        }

        return (
          <div className="prose prose-invert flex w-full items-baseline gap-3 rounded-2xl border border-neutral-400/20 bg-gradient-to-r from-white/10 to-neutral-700/5 p-4">
            <div className="flex h-8 min-h-8 w-8 min-w-8 items-center justify-center rounded-full border border-neutral-700 bg-neutral-100">
              <LogoShort className="size-3 text-neutral-900" />
            </div>
            <div>
              <Markdown
                components={{
                  h1: ({ children }) => (
                    <h1 className="text-body-sm text-neutral-300">
                      {children}
                    </h1>
                  ),
                  p: ({ children }) => (
                    <p className="text-body-sm">{children}</p>
                  ),
                }}
              >
                {message.message}
              </Markdown>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
