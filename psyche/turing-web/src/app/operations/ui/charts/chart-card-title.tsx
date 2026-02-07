import { cx } from '@/core/lib/tailwind/tailwind-utils';

interface ChartTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function ChartCardTitle({ children, className }: ChartTitleProps) {
  return (
    <h1 className={cx('font-semibold text-base text-neutral-0', className)}>
      {children}
    </h1>
  );
}
