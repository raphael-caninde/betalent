import { QuestionChatMessage } from '@/app/chat/model/chat-message';
import { useAiChat } from '@/app/chat/model/use-ai-chat';
import { ChatInput } from '@/app/chat/ui/chat-input';
import { ChatMenu } from '@/app/chat/ui/chat-menu';
import {
	AnswerChatMessageWidget,
	QuestionChatMessageWidget,
} from '@/app/chat/ui/chat-message-widget';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export function ChatTemplate({ id }: { id?: string }) {
	const chatInputWrapperRef = useRef<HTMLDivElement>(null);
	const chatWrapperRef = useRef<HTMLDivElement>(null);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const [chatWrapperHeight, setChatWrapperHeight] = useState<
		string | undefined
	>(undefined);
	const { messages, sendMessage } = useAiChat(id);
	const { t } = useTranslation();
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

	// biome-ignore lint/correctness/useExhaustiveDependencies: necessary to scroll when new messages are added
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
	}, [messages]);

	return (
		<main
			ref={chatWrapperRef}
			className="flex min-h-screen w-full flex-col items-center bg-[#0A0615] p-6 pt-0"
		>
			<div className="fixed z-20 flex w-[calc(100%-48px)] max-w-[744px] items-center justify-between bg-[#0A0615] pt-6 pb-2 ">
				<h1 className="text-neutral-200 text-tt-subtitle-lg ">
					{t('aiChat.title')}
				</h1>

				<ChatMenu />
			</div>
			<section
				className="flex w-full max-w-[744px] flex-col gap-8 pt-16 text-neutral-200 "
				style={{
					marginBottom: `calc(${chatWrapperHeight ? `${chatWrapperHeight}` : ''})`,
				}}
			>
				{messages.map((message) =>
					message instanceof QuestionChatMessage ? (
						<QuestionChatMessageWidget message={message} key={message.id} />
					) : (
						<AnswerChatMessageWidget message={message} key={message.id} />
					),
				)}
				<div ref={messagesEndRef} />
			</section>
			<div
				ref={chatInputWrapperRef}
				className="fixed bottom-6 w-[calc(100%-48px)] max-w-[744px] md:w-[60%]"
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
		</main>
	);
}
