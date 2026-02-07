import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { Employee } from '~/types/employee'
import type { useEmployeesApi } from '../api/use-employees-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de Employee
 * @param api - objeto retornado por useEmployeeApi()
 */
export function useEmployeeCrud(api: ReturnType<typeof useEmployeesApi>) {
  // Estado de abertura de modais
  const isEmployeeModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de employee para ações
  const selectedEmployee = ref<{ id: string; name: string } | null>(null)
  const selectedEmployeeForEdit = ref<Employee | null>(null)
  const selectedEmployeeToView = ref<Employee | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar um employee
   */
  function askToDeleteEmployee(id: string, name: string) {
    selectedEmployee.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de employee, chama API e atualiza lista
   */
  async function confirmDeleteEmployee() {
    if (!selectedEmployee.value) return
    isDeleting.value = true
    try {
      await api.deleteEmployee(selectedEmployee.value.id)
      toast.success(`O funcionário "${selectedEmployee.value.name}" foi excluído.`)
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedEmployee.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedEmployee.value = null
    }
  }

  /**
   * Abre modal de criação de employee
   */
  function openCreateModal() {
    isEmployeeModalOpen.value = true
  }

  /**
   * Abre modal de edição de employee
   */
  function openUpdateDialog(employee: Employee) {
    selectedEmployeeForEdit.value = employee
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de employee
   */
  function openViewDialog(employee: Employee) {
    selectedEmployeeToView.value = employee
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isEmployeeModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedEmployeeForEdit,
    isViewDialogOpen,
    selectedEmployeeToView,
    dialogOpen,
    selectedEmployee,
    isDeleting,
    // ações

    askToDeleteEmployee,
    confirmDeleteEmployee,
    openUpdateDialog,
    openViewDialog,
  }
}
