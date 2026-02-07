import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { ConfinedSpace } from '~/types/confined-space'
import type { useConfinedSpaceApi } from '../api/use-confined-space-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de ConfinedSpace
 * @param api - objeto retornado por useConfinedSpaceApi()
 */
export function useConfinedSpaceCrud(api: ReturnType<typeof useConfinedSpaceApi>) {
  // Estado de abertura de modais
  const isConfinedSpaceModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de confinedSpace para ações
  const selectedConfinedSpace = ref<{ id: string; name: string } | null>(null)
  const selectedConfinedSpaceForEdit = ref<ConfinedSpace | null>(null)
  const selectedConfinedSpaceToView = ref<ConfinedSpace | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar uma confinedSpace
   */
  function askToDeleteConfinedSpace(id: string, name: string) {
    selectedConfinedSpace.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de confinedSpace, chama API e atualiza lista
   */
  async function confirmDeleteConfinedSpace() {
    if (!selectedConfinedSpace.value) return
    isDeleting.value = true
    try {
      await api.deleteConfinedSpace(selectedConfinedSpace.value.id)
      toast.success(`O espaço confinado "${selectedConfinedSpace.value.name}" foi excluído.`)
      await api.getConfinedSpaces().refresh?.()
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedConfinedSpace.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedConfinedSpace.value = null
    }
  }

  /**
   * Abre modal de criação de confinedSpace
   */
  function openCreateModal() {
    isConfinedSpaceModalOpen.value = true
  }

  /**
   * Abre modal de edição de confinedSpace
   */
  function openUpdateDialog(confinedSpace: ConfinedSpace) {
    selectedConfinedSpaceForEdit.value = confinedSpace
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de confinedSpace
   */
  function openViewDialog(confinedSpace: ConfinedSpace) {
    selectedConfinedSpaceToView.value = confinedSpace
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isConfinedSpaceModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedConfinedSpaceForEdit,
    isViewDialogOpen,
    selectedConfinedSpaceToView,
    dialogOpen,
    selectedConfinedSpace,
    isDeleting,
    // ações

    askToDeleteConfinedSpace,
    confirmDeleteConfinedSpace,
    openUpdateDialog,
    openViewDialog,
  }
}
