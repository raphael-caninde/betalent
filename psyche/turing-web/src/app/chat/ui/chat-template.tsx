import {
  type ChatMessage,
  QuestionChatMessage,
} from '@/app/chat/model/chat-message';
import { ChatInput } from '@/app/chat/ui/chat-input';
import {
  AnswerChatMessageWidget,
  QuestionChatMessageWidget,
} from '@/app/chat/ui/chat-message-widget';
import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatCardQuestion } from './chat-card-question';

interface ChatTemplateProps {
  messages: ChatMessage[];
  sendMessage: (message: string) => void;
}

export function ChatTemplate({ messages, sendMessage }: ChatTemplateProps) {
  const { t } = useTranslation();

  const chatInputWrapperRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [_chatWrapperHeight, setChatWrapperHeight] = useState<
    string | undefined
  >(undefined);
  const { data: user } = useGetMeQuery();

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const questions = [
    { card: t('chat.questions.question1') },
    { card: t('chat.questions.question2') },
    { card: t('chat.questions.question3') },
  ];

  return (
    <div
      className={cx(
        'flex h-full w-full max-w-[1024px] flex-col items-center justify-end gap-2.5 rounded-2xl py-2',
      )}
    >
      <div
        className={cx(
          'scrollbar mb-2 flex w-full flex-1 flex-col gap-8 overflow-y-auto p-8',
          {
            'flex-grow': messages.length > 0,
          },
        )}
      >
        {messages.map((message) =>
          message instanceof QuestionChatMessage ? (
            <QuestionChatMessageWidget message={message} key={message.id} />
          ) : (
            <AnswerChatMessageWidget message={message} key={message.id} />
          ),
        )}
        <div ref={messagesEndRef} />
      </div>

      <div
        className={cx('', {
          hidden: messages.length > 0,
        })}
      >
        <div className="mb-4 flex justify-center gap-0.5 text-tt-subtitle-lg">
          <span className="text-neutral-200">{t('chat.header.title')}</span>
          <h1 className="text-center text-neutral-0">{user?.fullName}!</h1>
        </div>
        <p className="mb-8 whitespace-pre-line text-center text-neutral-300 text-tt-heading-xl">
          {t('chat.header.subtitle')}
        </p>
      </div>

      <div
        className={cx('row w-full justify-center gap-4 pb-36', {
          hidden: messages.length > 0,
        })}
      >
        {questions.map((question) => (
          <ChatCardQuestion
            key={question.card}
            question={question.card}
            onClick={() => sendMessage(question.card)}
            className="col"
          />
        ))}
      </div>

      <div ref={chatInputWrapperRef} className="w-full flex-shrink-0">
        <ChatInput
          onSend={sendMessage}
          onChangeHeight={() =>
            setChatWrapperHeight(
              chatInputWrapperRef?.current?.clientHeight
                ? `${chatInputWrapperRef?.current?.clientHeight}px`
                : undefined,
            )
          }
        />
      </div>
    </div>
  );
}
