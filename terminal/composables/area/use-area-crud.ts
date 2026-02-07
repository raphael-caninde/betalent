import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { Area } from '~/types/area'
import type { useAreasApi } from '../api/use-areas-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de Area
 * @param api - objeto retornado por useAreaApi()
 */
export function useAreaCrud(api: ReturnType<typeof useAreasApi>) {
  // Estado de abertura de modais
  const isAreaModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de area para ações
  const selectedArea = ref<{ id: string; name: string } | null>(null)
  const selectedAreaForEdit = ref<Area | null>(null)
  const selectedAreaToView = ref<Area | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar uma area
   */
  function askToDeleteArea(id: string, name: string) {
    selectedArea.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de area, chama API e atualiza lista
   */
  async function confirmDeleteArea() {
    if (!selectedArea.value) return
    isDeleting.value = true
    try {
      await api.deleteArea(selectedArea.value.id)
      toast.success(`A área "${selectedArea.value.name}" foi excluída.`)
      await api.getAreas().refresh?.()
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedArea.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedArea.value = null
    }
  }

  /**
   * Abre modal de criação de area
   */
  function openCreateModal() {
    isAreaModalOpen.value = true
  }

  /**
   * Abre modal de edição de area
   */
  function openUpdateDialog(area: Area) {
    selectedAreaForEdit.value = area
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de area
   */
  function openViewDialog(area: Area) {
    selectedAreaToView.value = area
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isAreaModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedAreaForEdit,
    isViewDialogOpen,
    selectedAreaToView,
    dialogOpen,
    selectedArea,
    isDeleting,
    // ações

    askToDeleteArea,
    confirmDeleteArea,
    openUpdateDialog,
    openViewDialog,
  }
}
