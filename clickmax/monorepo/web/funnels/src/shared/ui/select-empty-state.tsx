import { Button } from '@clickmax/ui'

export interface SelectEmptyStateProps {
  onAddClick: () => void
  text: string
  cta: string
}

export function SelectEmptyState({ onAddClick, text, cta }: SelectEmptyStateProps) {
  return (
    <div className="flex min-h-[535px] flex-col items-center justify-center gap-6">
      <p className="text-center font-inter font-semibold text-[18px] text-neutral-base leading-[140%]">
        {text}
      </p>
      <Button
        variant="solid"
        className="h-10 max-w-[216px] px-4 py-1.5 font-inter font-medium text-neutral-ultra-dark text-sm leading-[120%]"
        onClick={onAddClick}
      >
        {cta}
      </Button>
    </div>
  )
}
