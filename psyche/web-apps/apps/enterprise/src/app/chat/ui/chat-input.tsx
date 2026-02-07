import { ArrowUp } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'ui/button/index.tsx';

interface ChatInputProps {
	onChangeHeight?: (height: string) => void;
	onSend: (message: string) => void;
}

export function ChatInput({ onChangeHeight, onSend }: ChatInputProps) {
	const { t } = useTranslation();

	const [height, setHeight] = React.useState<string | undefined>(undefined);
	const textareaRef = React.useRef<HTMLTextAreaElement>(null);

	function onSendMessage() {
		const textarea = textareaRef.current;
		if (!textarea || !textarea?.value) return;
		onSend(textarea.value);
		textarea.value = '';
	}

	return (
		<div className="rounded-2xl border border-neutral-700 bg-dark-1/24 px-4 py-6">
			<div>
				<form
					className="relative flex cursor-text items-center justify-center overflow-hidden rounded-[80px] border-[1.5px] border-secondary-main bg-dark-2 pr-2 pl-3.5 shadow-input-chat"
					onSubmit={(e) => {
						e.preventDefault();
						onSendMessage();
					}}
					onClick={() => textareaRef.current?.focus()}
				>
					<textarea
						ref={textareaRef}
						className="w-full resize-none overflow-y-hidden border-none bg-dark-2 text-secondary-light outline-none ring-0 placeholder:text-neutral-400"
						rows={1}
						placeholder={t('chat.askAQuestion')}
						style={{ height: height }}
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
					/>
					<Button
						type="submit"
						variant="chat"
						className="my-2 bg-gradient-to-br from-secondary-main to-purple-dark shadow-chat-button"
					>
						<ArrowUp />
					</Button>
				</form>
			</div>
		</div>
	);
}
