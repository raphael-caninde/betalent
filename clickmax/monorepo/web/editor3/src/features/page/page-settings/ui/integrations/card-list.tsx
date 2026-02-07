import NiceModal from '@ebay/nice-modal-react'
import { usePageContext } from '@/entities/page/model/context'
import * as SettingsBox from '@/entities/page/ui/settings-box'

import type { ClosePayload, ConfirmationModalProps } from '@/shared/ui/confirmation-modal'
import { ConfirmationModal } from '@/shared/ui/confirmation-modal'
import { ChevronDown } from '@/shared/ui/icons'
import { Switch } from '@/shared/ui/switch'

import type { AllIntegrations, IntegrationCard } from '../../model/types'

interface CardListProps {
  cards: IntegrationCard[]
  isMain: boolean
  setSelectedIntegration: (cardId: keyof AllIntegrations | null) => void
}

export function CardList({ cards, isMain, setSelectedIntegration }: CardListProps) {
  const { snapshot, actions } = usePageContext()

  const page = snapshot.show.data!
  const configs = snapshot.show.data!.configs

  const filteredCards = cards.filter((card) => {
    const currentIntegration = configs?.[card.id]

    if (isMain) {
      return card.isMain || (!card.isMain && currentIntegration !== undefined)
    }

    return !card.isMain && currentIntegration === undefined
  })

  async function onRemove(cardId: keyof AllIntegrations) {
    const modalProps: ConfirmationModalProps = {
      cancelText: 'Cancelar',
      confirmText: 'Sim',
      title: 'Você tem certeza que deseja remover esta integração?',
    }

    const payload: ClosePayload = await NiceModal.show(ConfirmationModal, modalProps)

    if (payload.confirm) {
      await actions.update({
        ...page,
        configs: {
          ...page?.configs,
          [cardId]: {},
        },
      })
    }

    payload.remove()
  }

  if (!filteredCards.length) {
    return (
      <p className="font-semibold text-base text-gray-700">
        Não existem mais integrações disponíveis para adicionar.
      </p>
    )
  }

  return (
    <div className="flex flex-wrap gap-6">
      {filteredCards.map((card) => {
        const currentIntegration = configs?.[card.id]
        const isActiveIntegration =
          currentIntegration !== undefined && Object.keys(currentIntegration).length > 0

        return (
          <SettingsBox.Root
            key={card.id}
            className="w-full max-w-[408px] flex-col items-start justify-start gap-8"
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-4">
                {card.icon}
                <p className="font-semibold text-base text-black-base">{card.label}</p>
              </div>

              <Switch
                className="cursor-pointer"
                checked={isActiveIntegration}
                onClick={
                  isActiveIntegration
                    ? () => void onRemove(card.id)
                    : () => setSelectedIntegration(card.id)
                }
              />
            </div>

            <p className="font-medium text-gray-700 text-sm">{card.description}</p>

            <button
              className="flex w-full justify-between font-semibold text-primary-800 text-xs"
              onClick={() => setSelectedIntegration(card.id)}
            >
              {isActiveIntegration ? 'Ver detalhes' : 'Adicionar integração'}
              <ChevronDown className="-rotate-90 stroke-primary-800" />
            </button>
          </SettingsBox.Root>
        )
      })}
    </div>
  )
}
