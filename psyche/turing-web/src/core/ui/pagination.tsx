import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Button } from '@/core/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  const { t } = useTranslation();

  if (totalPages <= 0) {
    return null;
  }

  return (
    <div className={cx('flex items-center justify-center gap-1', className)}>
      <Button
        variant="ghost"
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        className="h-8 w-8 p-0"
        aria-label={t('pagination.firstPage')}
      >
        <ChevronsLeft className="size-5 text-neutral-100" />
      </Button>

      <Button
        variant="ghost"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="h-8 w-8 p-0"
        aria-label={t('pagination.previousPage')}
      >
        <ChevronLeft className="size-5 text-neutral-100" />
      </Button>

      <div className="flex w-9 items-center justify-center rounded-lg bg-neutral-300 p-1 text-neutral-1000">
        {currentPage}
      </div>

      <Button
        variant="ghost"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="h-8 w-8 p-0"
        aria-label={t('pagination.nextPage')}
      >
        <ChevronRight className="size-5 text-neutral-100" />
      </Button>

      <Button
        variant="ghost"
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        className="h-8 w-8 p-0"
        aria-label={t('pagination.lastPage')}
      >
        <ChevronsRight className="size-5 text-neutral-100" />
      </Button>
    </div>
  );
}
