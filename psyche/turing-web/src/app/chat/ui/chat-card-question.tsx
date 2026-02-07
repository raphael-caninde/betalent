import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Question } from '@/core/ui/icons/questions';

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
        'flex w-full max-w-64 cursor-pointer flex-col items-center gap-4 rounded-2xl border border-neutral-0/20 bg-transparent p-4',
        'justify-center',
        className,
      )}
      onClick={onClick}
    >
      <div className="rounded-2xl bg-neutral-100/5 p-2">
        <Question className="size-5 text-neutral-100" />
      </div>
      <div className="flex flex-1 items-center justify-center text-center">
        <p className="text-body-sm text-neutral-0 leading-tight">{question}</p>
      </div>
    </div>
  );
}
