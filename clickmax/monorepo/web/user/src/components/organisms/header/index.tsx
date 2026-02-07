import type { HeaderAssembledProps } from '@clickmax/ui'
import { HeaderAssembled } from '@clickmax/ui'

export default function Header({
  title,
  subtitle,
  description,
  loading,
  ...props
}: HeaderAssembledProps) {
  return (
    <HeaderAssembled
      title={title || ''}
      subtitle={subtitle || ''}
      description={description || ''}
      loading={loading}
      {...props}
    />
  )
}
