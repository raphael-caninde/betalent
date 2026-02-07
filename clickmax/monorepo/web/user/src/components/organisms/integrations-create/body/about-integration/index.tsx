import { SectionBox } from '@clickmax/ui'

interface AboutIntegrationProps {
  typeIntegration: string
  eventIntegration: string
  defaultIntegration: string
  platformIntegrationsCircle: string
  platformIntegrationsWithMoreOneStep: string
  typeIntegrationFormatted: string
  t: any
  renderListItem: (key: string) => JSX.Element
}

export default function AboutIntegration({
  typeIntegration,
  eventIntegration,
  defaultIntegration,
  platformIntegrationsCircle,
  platformIntegrationsWithMoreOneStep,
  t,
  renderListItem,
}: AboutIntegrationProps) {
  return (
    <SectionBox.Assembled title={t.about} subtitle={t.aboutDescription} rootClassName="py-8">
      {defaultIntegration === 'clickmax' ? (
        <ol className="flex w-full list-decimal flex-col gap-2 pl-4 font-medium text-black-base text-sm">
          <li>
            {t.type} <strong>{t[eventIntegration as keyof (typeof t)[keyof typeof t]]}</strong>
          </li>
          <li>{t.Out.text1}</li>
          <li>{t.Out.text2}</li>
        </ol>
      ) : (
        <ol className="flex w-full list-decimal flex-col gap-2 pl-4 font-medium text-black-base text-sm">
          {['text1', 'text2', 'text3', 'text4'].map((key) => renderListItem(key))}

          {(typeIntegration === 'hotmart' ||
            typeIntegration === 'ticto' ||
            typeIntegration === 'kiwify' ||
            typeIntegration === 'eduzz' ||
            typeIntegration === 'monetizze' ||
            typeIntegration === 'pagarme' ||
            typeIntegration === 'perfectpay' ||
            typeIntegration === 'stripe' ||
            typeIntegration === 'yampi') && (
            <>
              {renderListItem('text5')}
              {renderListItem('text6')}
              {renderListItem('text7')}
            </>
          )}

          {(typeIntegration === 'hotmart' ||
            typeIntegration === 'eduzz' ||
            typeIntegration === 'perfectpay' ||
            typeIntegration === 'stripe' ||
            typeIntegration === 'yampi') &&
            renderListItem('text8')}

          {typeIntegration === 'stripe' && renderListItem('text9')}

          {(defaultIntegration === 'piperun' ||
            ['manychat'].includes(typeIntegration) ||
            typeIntegration === 'vstage' ||
            typeIntegration === 'webinarkit') &&
            renderListItem('text5')}

          {(defaultIntegration === typeIntegration ||
            defaultIntegration === platformIntegrationsCircle ||
            defaultIntegration === platformIntegrationsWithMoreOneStep) && (
            <>
              {['make', 'zapier'].includes(defaultIntegration) && (
                <>
                  {renderListItem('text5')}
                  {renderListItem('text6')}
                </>
              )}
              {(typeIntegration === 'zapier' || defaultIntegration === 'zapier') &&
                renderListItem('text7')}

              {['vunel', 'activecampaign'].includes(typeIntegration) && (
                <>
                  {renderListItem('text5')}
                  {renderListItem('text6')}
                </>
              )}
            </>
          )}
        </ol>
      )}
    </SectionBox.Assembled>
  )
}
