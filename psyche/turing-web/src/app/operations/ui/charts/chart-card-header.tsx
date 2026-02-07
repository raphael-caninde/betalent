import { cx } from '@/core/lib/tailwind/tailwind-utils';

interface ChartTitleProps {
  title?: string;
  subtitle?: string;
  className?: string;
  titleClassName?: string;
  subTitleClassName?: string;
}

export function ChartCardHeader({
  className,
  subtitle,
  title,
  subTitleClassName,
  titleClassName,
}: ChartTitleProps) {
  return (
    <div className={cx('w-full pb-5', className)}>
      <h1
        className={cx('font-semibold text-base text-neutral-0', titleClassName)}
      >
        {title}
      </h1>
      <h2 className={cx('text-neutral-0 text-xs', subTitleClassName)}>
        {subtitle}
      </h2>
    </div>
  );
}
