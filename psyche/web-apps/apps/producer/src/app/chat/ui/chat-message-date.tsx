import i18n from '@/core/lib/i18n';
import { formatDate } from 'shared/utils/date.ts';

interface ChatMessageProps {
	date: string;
}

export function ChatMessageDate({ date }: ChatMessageProps) {
	const formattedDate = formatDate(date, "dd MMMM HH:mm'h'", i18n.language);

	return (
		<p className="font-normal text-secondary-light text-xs capitalize leading-[66%]">
			{formattedDate}
		</p>
	);
}
