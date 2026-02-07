import { Button } from '../button'
import { Skeleton } from '../skeleton'
import { ContextualBoxRoot } from './contextual-box-root'
import { ContextualBoxSubtitle } from './contextual-box-subtitle'
import { ContextualBoxTextContent } from './contextual-box-text-content'
import { ContextualBoxTitle } from './contextual-box-title'

export interface ContextualBoxAssembledProps {
  title: string
  subtitle: string
  cta: string
  onCtaClick: () => void
  imagePath: string
  loading?: boolean
}

export function ContextualBoxAssembled({
  cta,
  subtitle,
  title,
  imagePath,
  onCtaClick,
  loading,
}: ContextualBoxAssembledProps): React.JSX.Element {
  return loading ? (
    <Skeleton />
  ) : (
    <ContextualBoxRoot>
      <ContextualBoxTextContent>
        <ContextualBoxSubtitle>{subtitle}</ContextualBoxSubtitle>

        <ContextualBoxTitle>{title}</ContextualBoxTitle>

        <Button onClick={onCtaClick}>{cta}</Button>
      </ContextualBoxTextContent>

      <img src={imagePath} alt={subtitle} className="h-full w-max justify-end" />
    </ContextualBoxRoot>
  )
}
