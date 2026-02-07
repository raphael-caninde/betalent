import { useTranslation } from 'react-i18next'
import { SelectV2 } from '@/shared/ui/select-v2'
import type { Domain } from '../model/domain-contracts.js'

interface DomainSelectProps {
  onChange: (value: string) => void
  selected: string
  domains: Array<Domain>
  hasError: boolean
}

export function DomainSelect({ domains, selected, onChange, hasError }: DomainSelectProps) {
  const { t } = useTranslation()
  const translations = t('templateForm', { returnObjects: true })

  return (
    <SelectV2
      items={domains.map(({ id, name }) => ({ id, value: name }))}
      onChange={({ id }) => onChange(`${id}`)}
      selectedId={selected}
      hasError={hasError}
      placeholder={translations.domainPlaceholder}
    />
  )
}
