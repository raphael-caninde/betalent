/* eslint-disable boundaries/element-types */

import { Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect } from 'react'
import {
  useBlockUsersMutation,
  useListClientsMutation,
  useUnblockUsersMutation,
} from '@/entities/projects/model/use-user-mutation'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { appToast } from '@/shared/ui/toast'

export const BlockUsersModal = NiceModal.create(({ isBlocked }: { isBlocked: boolean }) => {
  const { visible, close } = useSheet()
  const blockUsers = useBlockUsersMutation()
  const unblockUsers = useUnblockUsersMutation()

  const {
    actions,
    snapshot: { tableClients, clientsFilters },
  } = useModeration()

  const listClients = useListClientsMutation()

  async function handleBlockUsers() {
    try {
      if (isBlocked) {
        await unblockUsers.mutateAsync({ clientIds: [...tableClients] })
      } else {
        await blockUsers.mutateAsync({ clientIds: [...tableClients] })
      }
      appToast.success({
        title: 'Sucesso',
        description: isBlocked
          ? 'Usuários desbloqueados com sucesso'
          : 'Usuários bloqueados com sucesso',
      })
      await listClients.mutateAsync(clientsFilters)
      close()
    } catch (_error) {
      appToast.error({
        title: 'Erro',
        description: isBlocked ? 'Erro ao desbloquear usuários' : 'Erro ao bloquear usuários',
      })
      close()
    }
  }

  useEffect(() => {
    if (listClients.isSuccess) {
      actions.setClients(listClients.data)
    }
  }, [actions, listClients.data, listClients.isSuccess])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => close()} />
        <Modal.Content className="flex w-[400px] min-w-[400px] items-start gap-8 bg-white px-8 pt-8 pb-8">
          <div className="flex w-full flex-col gap-2">
            <div className="w-full">
              <p className="font-medium text-black-base text-sm">
                {isBlocked
                  ? 'Tem certeza que deseja desbloquear esses usuários?'
                  : 'Tem certeza que deseja bloquear esses usuários?'}
              </p>
            </div>

            <div className="flex w-full flex-row">
              <button type="button" className="mt-8 w-full self-center" onClick={close}>
                Cancelar
              </button>
              <button
                type="button"
                className="mt-8 w-full self-center rounded-2xl bg-primary-700 py-3 text-white"
                onClick={() => void handleBlockUsers()}
              >
                Sim
              </button>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
