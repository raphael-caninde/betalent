import { ArrowUp } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.js';
import { AI } from 'ui/icons/ai.tsx';

interface ChatInputProps {
	onChangeHeight?: (height: string) => void;
	onSend: (message: string) => void;
}

export function ChatInput({ onChangeHeight, onSend }: ChatInputProps) {
	const [height, setHeight] = React.useState<string | undefined>(undefined);
	const textareaRef = React.useRef<HTMLTextAreaElement>(null);

	const { t } = useTranslation();

	function onSendMessage() {
		const textarea = textareaRef.current;
		if (!textarea || !textarea?.value) return;
		onSend(textarea.value);
		textarea.value = '';
		textarea.style.height = 'auto';
	}

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				onSendMessage();
			}}
			onClick={() => textareaRef.current?.focus()}
			className=" flex cursor-text items-center justify-between rounded-[80px] border-[1.5px] border-secondary-main bg-neutral-800 p-2 shadow-[0_-2px_10px_secondary-main/50] shadow-secondary-main outline-1 outline-secondary-main "
			aria-label={t('aiChat.formAriaLabel')}
		>
			<div className="ml-2 flex w-full items-center justify-center">
				<AI width={24} height={24} className="text-secondary-main" />

				<textarea
					ref={textareaRef}
					rows={1}
					placeholder={t('aiChat.inputPlaceholder')}
					onKeyDown={(e) => {
						if (e.key === 'Enter' && !e.shiftKey) {
							e.preventDefault();
							onSendMessage();
						}
					}}
					onChange={(e) => {
						const target = e.target as HTMLTextAreaElement;
						target.style.height = 'auto';
						target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
						setHeight(target.style.height);
						if (height !== target.style.height && onChangeHeight) {
							onChangeHeight(target.style.height);
						}
					}}
					aria-label={t('aiChat.inputPlaceholder')}
					aria-multiline="true"
					className="w-full resize-none overflow-y-hidden border-none bg-transparent text-body-sm text-secondary-light outline-none ring-0 placeholder:text-secondary-light"
					style={{ height: height }}
				/>
			</div>

			<Button
				type="submit"
				className="cursor-pointer rounded-full bg-linear-150 from-secondary-main to-secondary-dark p-2"
			>
				<ArrowUp
					width={20}
					height={20}
					aria-label={t('aiChat.inputButtonAriaLabel')}
					className="text-light-primary"
				/>
			</Button>
		</form>
	);
}
