import { useState } from 'react'
import * as SettingsBox from '@/entities/page/ui/settings-box'
import { ChevronDown } from '@/shared/ui/icons'
import { useToggleSaveButton } from '../../lib/toggle-save-button'
import type { AllIntegrations, FormRef } from '../../model/types'
import { CardList } from './card-list'
import { cards } from './cards'
import { GoogleAnalyticsIntegration } from './google-analytics'
import { GoogleTagManagerIntegration } from './google-tag-manager'
import { MetaIntegration } from './meta'
import { WhatsAppIntegration } from './whatsapp'

interface IntegrationsProps {
  getFormRef: (ref: FormRef | null) => void
}

export function Integrations({ getFormRef }: IntegrationsProps) {
  const [selectedIntegration, setSelectedIntegration] = useState<keyof AllIntegrations | null>(null)

  const [isMoreIntegrationsSectionOpen, setIsMoreIntegrationSectionOpen] = useState(false)

  const goBack = () => setSelectedIntegration(null)

  const individualIntegrations: Record<keyof AllIntegrations, React.JSX.Element> = {
    whatsapp: <WhatsAppIntegration goBack={goBack} ref={getFormRef} />,
    meta: <MetaIntegration goBack={goBack} ref={getFormRef} />,
    googleAnalytics: <GoogleAnalyticsIntegration goBack={goBack} ref={getFormRef} />,
    googleTagManager: <GoogleTagManagerIntegration goBack={goBack} ref={getFormRef} />,
  }

  useToggleSaveButton(!!selectedIntegration)

  if (selectedIntegration) return individualIntegrations[selectedIntegration]

  return (
    <div>
      <SettingsBox.Title>Análise de campanha</SettingsBox.Title>
      <SettingsBox.Description className="mt-4 mb-12">
        Monitore o desempenho dessa página com suas ferramentas de análise e acompanhamento
      </SettingsBox.Description>

      <CardList cards={cards} isMain setSelectedIntegration={setSelectedIntegration} />

      <button
        className="my-6 flex w-full items-center justify-start gap-2 font-semibold text-primary-800 text-sm"
        onClick={() => setIsMoreIntegrationSectionOpen(!isMoreIntegrationsSectionOpen)}
      >
        {isMoreIntegrationsSectionOpen ? 'Ver menos' : 'Ver mais integrações'}
        <ChevronDown className="stroke-primary-800" />
      </button>

      {isMoreIntegrationsSectionOpen && (
        <CardList cards={cards} isMain={false} setSelectedIntegration={setSelectedIntegration} />
      )}
    </div>
  )
}
