import { cx } from '@/core/lib/tailwind/tailwind-utils';

interface GraphicCardProps {
  children: React.ReactNode;
  className?: string;
}

export function ChartCardContainer({ children, className }: GraphicCardProps) {
  return (
    <div
      className={cx(
        'rounded-2xl border border-neutral-400/20 bg-gradient-to-r from-white/10 to-neutral-700/5 p-4 shadow-md',
        className,
      )}
    >
      <div className="scrollbar flex h-full w-full items-start justify-center overflow-y-auto p-2">
        {children}
      </div>
    </div>
  );
}
