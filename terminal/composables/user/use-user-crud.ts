import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { User } from '~/types/user'
import type { useUserApi } from '../api/use-user-api'

/**
 * Composable para gerenciar diálogos e ações de CRUD de User
 * @param api - objeto retornado por useUserApi()
 */
export function useUserCrud(api: ReturnType<typeof useUserApi>) {
  // Estado de abertura de modais
  const isUserModalOpen = ref(false)
  const isUpdateDialogOpen = ref(false)
  const isViewDialogOpen = ref(false)
  const dialogOpen = ref(false)

  // Seleção de user para ações
  const selectedUser = ref<{ id: string; name: string } | null>(null)
  const selectedUserForEdit = ref<User | null>(null)
  const selectedUserToView = ref<User | null>(null)

  // Estado de carregamento de exclusão
  const isDeleting = ref(false)

  /**
   * Solicita confirmação antes de deletar um user
   */
  function askToDeleteUser(id: string, name: string) {
    selectedUser.value = { id, name }
    dialogOpen.value = true
  }

  /**
   * Confirma exclusão de user, chama API e atualiza lista
   */
  async function confirmDeleteUser() {
    if (!selectedUser.value) return
    isDeleting.value = true
    try {
      await api.deleteUser(selectedUser.value.id)
      toast.success(`O usuário "${selectedUser.value.name}" foi excluído.`)
    } catch (error) {
      toast.error(`Não foi possível deletar "${selectedUser.value.name}".`)
    } finally {
      isDeleting.value = false
      dialogOpen.value = false
      selectedUser.value = null
    }
  }

  /**
   * Abre modal de criação de user
   */
  function openCreateModal() {
    isUserModalOpen.value = true
  }

  /**
   * Abre modal de edição de user
   */
  function openUpdateDialog(user: User) {
    selectedUserForEdit.value = user
    isUpdateDialogOpen.value = true
  }

  /**
   * Abre modal de visualização de user
   */
  function openViewDialog(user: User) {
    selectedUserToView.value = user
    isViewDialogOpen.value = true
  }

  return {
    // modais
    isUserModalOpen,
    openCreateModal,
    isUpdateDialogOpen,
    selectedUserForEdit,
    isViewDialogOpen,
    selectedUserToView,
    dialogOpen,
    selectedUser,
    isDeleting,
    // ações

    askToDeleteUser,
    confirmDeleteUser,
    openUpdateDialog,
    openViewDialog,
  }
}
