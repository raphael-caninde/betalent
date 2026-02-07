import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { Tool } from '~/types/tool'
import type { useToolApi } from '../api/use-tool-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de Tool
 * @param api - objeto retornado por useToolsApi()
 */
export function useToolCrud(api: ReturnType<typeof useToolApi>) {
  // Estado de abertura de modais
  const isToolModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de tool para ações
  const selectedTool = ref<{ id: string; name: string } | null>(null)
  const selectedToolForEdit = ref<Tool | null>(null)
  const selectedToolToView = ref<Tool | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar uma tool
   */
  function askToDeleteTool(id: string, name: string) {
    selectedTool.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de tool, chama API e atualiza lista
   */
  async function confirmDeleteTool() {
    if (!selectedTool.value) return
    isDeleting.value = true
    try {
      await api.deleteTool(selectedTool.value.id)
      toast.success(`A ferramenta "${selectedTool.value.name}" foi excluída.`)
      await api.getTools().refresh?.()
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedTool.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedTool.value = null
    }
  }

  /**
   * Abre modal de criação de tool
   */
  function openCreateModal() {
    isToolModalOpen.value = true
  }

  /**
   * Abre modal de edição de tool
   */
  function openUpdateDialog(tool: Tool) {
    selectedToolForEdit.value = tool
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de tool
   */
  function openViewDialog(tool: Tool) {
    selectedToolToView.value = tool
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isToolModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedToolForEdit,
    isViewDialogOpen,
    selectedToolToView,
    dialogOpen,
    selectedTool,
    isDeleting,
    // ações

    askToDeleteTool,
    confirmDeleteTool,
    openUpdateDialog,
    openViewDialog,
  }
}
