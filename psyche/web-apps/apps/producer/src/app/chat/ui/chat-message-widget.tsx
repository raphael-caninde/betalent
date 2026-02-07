import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Markdown from 'react-markdown';
// import { Retry } from "ui/icons/retry.tsx";
import { Checked } from 'ui/icons/checked.js';
// import { ThumbsUp } from "ui/icons/thumbs-up.tsx";
// import { ThumbsDown } from "ui/icons/thumbs-down.tsx";
import { Copy } from 'ui/icons/copy.tsx';
import { LogoShort } from 'ui/icons/logo.js';
import type { ChatMessage } from '../model/chat-message';
import { ChatMessageDate } from './chat-message-date';

interface ChatMessageProps {
	message: ChatMessage;
}

export function QuestionChatMessageWidget({ message }: ChatMessageProps) {
	return (
		<div className="flex max-w-1/2 flex-col gap-2 self-end">
			<p className="break-words rounded-2xl border border-neutral-400/20 bg-secondary-main/50 p-4 font-normal text-secondary-light">
				{message.message}
			</p>

			<div className="flex w-full justify-end">
				<ChatMessageDate date={message.createdAt} />
			</div>
		</div>
	);
}

export function AnswerChatMessageWidget({ message }: ChatMessageProps) {
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);
	const [showCopyFeedbackIcon, setShowCopyFeedbackIcon] = useState(false);
	const { t } = useTranslation();

	const handleCopyMessage = () => {
		navigator.clipboard.writeText(message.message).then(() => {
			setShowCopyFeedbackIcon(true);
			timeoutRef.current = setTimeout(() => {
				setShowCopyFeedbackIcon(false);
			}, 2000);
		});
	};

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	return (
		<div className="flex max-w-1/2 flex-col gap-2 self-start">
			<div className="relative flex w-full flex-col items-start gap-4 overflow-hidden rounded-2xl border border-neutral-400/20 bg-[linear-gradient(92deg,rgba(255,255,255,0.10)_-84.64%,rgba(84,84,84,0.06)_116.41%)] p-4">
				<div className="flex items-center gap-2">
					<div className="flex h-6 min-h-6 w-6 min-w-6 items-center justify-center rounded-full bg-secondary-light">
						<LogoShort
							width={13.83}
							height={10.5}
							className="mr-0.5 text-secondary-main"
						/>
					</div>

					<p className="font-semibold text-base text-secondary-light leading-none">
						Turing
					</p>
				</div>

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
						return (
							<p className="break-words font-normal text-secondary-light text-xs leading-[150%]">
								{t('aiChat.errors.aiMessage')}
							</p>
						);
					}
					return (
						<div className="prose-invert">
							<Markdown>{message.message}</Markdown>
						</div>
					);
				})()}

				<div className="flex w-full items-center justify-start gap-2">
					{/* <ThumbsUp
            onClick={() => console.log("TODO: Thumbs up")}
            width={16}
            height={16}
            role="button"
            className="text-light-secondary cursor-pointer"
          />
          <ThumbsDown
            onClick={() => console.log("TODO: Thumbs down")}
            width={16}
            height={16}
            role="button"
            className="text-light-secondary cursor-pointer"
          /> */}
					{showCopyFeedbackIcon ? (
						<Checked
							width={16}
							height={16}
							className="cursor-pointer text-secondary-light"
						/>
					) : (
						<Copy
							onClick={handleCopyMessage}
							width={16}
							height={16}
							role="button"
							aria-label={t('aiChat.copyButtonAriaLabel')}
							className="cursor-pointer text-secondary-light"
						/>
					)}
					{/* <Retry
            onClick={() => console.log("TODO: Retry")}
            width={14}
            height={14}
            role="button"
            className="text-light-secondary cursor-pointer"
          /> */}
				</div>

				<img
					src={'/assets/images/ai-chat-answer-gradient.png'}
					aria-hidden="true"
					className="absolute top-0 right-0 max-w-[243px] object-cover"
					alt=""
				/>
			</div>

			<div className="flex w-full justify-start">
				<ChatMessageDate date={message.createdAt} />
			</div>
		</div>
	);
}
