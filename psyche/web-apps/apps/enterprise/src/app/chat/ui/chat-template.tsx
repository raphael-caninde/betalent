import { QuestionChatMessage } from '@/app/chat/model/chat-message';
import { useAiChat } from '@/app/chat/model/use-ai-chat';
import { ChatInput } from '@/app/chat/ui/chat-input';
import {
	AnswerChatMessageWidget,
	QuestionChatMessageWidget,
} from '@/app/chat/ui/chat-message-widget';
import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from 'ui/lib/tailwind-utils.js';
import { ChatCardQuestion } from './chat-card-question';

export function ChatTemplate({ id }: { id?: string }) {
	const { t } = useTranslation();

	const chatInputWrapperRef = useRef<HTMLDivElement>(null);
	const chatWrapperRef = useRef<HTMLDivElement>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const [_chatWrapperHeight, setChatWrapperHeight] = useState<
		string | undefined
	>(undefined);
	const { messages, sendMessage } = useAiChat(id);
	const { data } = useGetMeQuery();

	const updateChatWrapperHeight = useCallback(() => {
		setChatWrapperHeight(
			chatInputWrapperRef?.current?.clientHeight
				? `${chatInputWrapperRef?.current?.clientHeight}px`
				: undefined,
		);
	}, []);

	useEffect(() => {
		updateChatWrapperHeight();
	}, [updateChatWrapperHeight]);

	useEffect(() => {
		if (messages.length > 0) {
			messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
		}
	}, [messages]);

	const questions = [
		{ card: t('chat.questions.question1') },
		{ card: t('chat.questions.question2') },
		{ card: t('chat.questions.question3') },
		{ card: t('chat.questions.question4') },
	];

	return (
		<div
			ref={chatWrapperRef}
			className={cx(
				'flex h-screen w-full flex-col items-center justify-end gap-2.5 p-6',
				{ 'justify-center': messages.length === 0 },
			)}
		>
			<div
				className={cx(
					'scrollbar-hide flex w-full max-w-[800px] flex-col gap-8 overflow-y-auto',
					{ 'flex-grow': messages.length > 0 },
				)}
				style={
					{
						// marginBottom: `calc(${chatWrapperHeight ? `${chatWrapperHeight} + 48px` : ''})`,
					}
				}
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
				className={cx({
					hidden: messages.length > 0,
				})}
			>
				<h1 className="mb-8 text-center text-neutral-200 text-tt-subtitle-lg">
					{t('chat.header.title')}
					{data?.fullName}!
				</h1>
				<p className="mb-16 whitespace-pre-line text-center text-neutral-200 text-tt-heading-xl">
					{t('chat.header.subtitle')}
				</p>
			</div>

			<div
				className={cx(
					'mb-14 grid w-full max-w-[800px] grid-cols-4 gap-x-4 gap-y-8',
					{
						hidden: messages.length > 0,
					},
				)}
			>
				{questions.map((question) => (
					<ChatCardQuestion
						key={question.card}
						question={question.card}
						onClick={() => sendMessage(question.card)}
					/>
				))}
			</div>

			<div
				ref={chatInputWrapperRef}
				className="w-full max-w-[800px] flex-shrink-0"
			>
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
