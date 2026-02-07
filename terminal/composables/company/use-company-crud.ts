import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { Company } from '~/types/company'
import type { useCompanyApi } from '~/composables/api/use-company-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de Company
 * @param api - objeto retornado por useCompanyApi()
 */
export function useCompanyCrud(api: ReturnType<typeof useCompanyApi>) {
  // Estado de abertura de modais
  const isCompanyModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de company para ações
  const selectedCompany = ref<{ id: string; name: string } | null>(null)
  const selectedCompanyForEdit = ref<Company | null>(null)
  const selectedCompanyToView = ref<Company | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar uma company
   */
  function askToDeleteCompany(id: string, name: string) {
    selectedCompany.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de company, chama API e atualiza lista
   */
  async function confirmDeleteCompany() {
    if (!selectedCompany.value) return
    isDeleting.value = true
    try {
      await api.deleteCompany(selectedCompany.value.id)
      toast.success(`A empresa "${selectedCompany.value.name}" foi excluída.`)
      await api.getCompanies().refresh?.()
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedCompany.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedCompany.value = null
    }
  }

  /**
   * Abre modal de criação de company
   */
  function openCreateModal() {
    isCompanyModalOpen.value = true
  }

  /**
   * Abre modal de edição de company
   */
  function openUpdateDialog(company: Company) {
    selectedCompanyForEdit.value = company
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de company
   */
  function openViewDialog(company: Company) {
    selectedCompanyToView.value = company
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isCompanyModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedCompanyForEdit,
    isViewDialogOpen,
    selectedCompanyToView,
    dialogOpen,
    selectedCompany,
    isDeleting,
    // ações
    askToDeleteCompany,
    confirmDeleteCompany,
    openUpdateDialog,
    openViewDialog,
  }
}
