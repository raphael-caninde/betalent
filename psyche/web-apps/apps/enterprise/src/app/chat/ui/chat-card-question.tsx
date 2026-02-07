import { Question } from 'ui/icons/questions.tsx';
import { cx } from 'ui/lib/tailwind-utils.js';

interface ChatCardQuestionProps {
	question: string;
	onClick: () => void;
	className?: string;
}

export function ChatCardQuestion({
	question,
	onClick,
	className,
}: ChatCardQuestionProps) {
	return (
		<div
			className={cx(
				'flex h-[124px] w-full max-w-64 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-neutral-0/20 bg-transparent p-4',
				'justify-center',
				className,
			)}
			onClick={onClick}
		>
			<div className="rounded-2xl bg-secondary-light/5 p-2">
				<Question className="size-5 text-secondary-light" />
			</div>
			<div className="flex flex-1 items-center justify-center text-center">
				<p className="text-body-caption text-neutral-0 leading-tight">
					{question}
				</p>
			</div>
		</div>
	);
}
