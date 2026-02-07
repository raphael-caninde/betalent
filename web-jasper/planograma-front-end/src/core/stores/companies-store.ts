import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { User } from '@/infra/models/planogram/users-models'

export const Users = defineStore('companiesUserStore', () => {
  const userSelected = ref<User>()

  const registerUserModal = ref<boolean>(false)
  const deleteUserModal = ref<boolean>(false)
  const resetPasswordModal = ref<boolean>(false)

  return { userSelected, registerUserModal, deleteUserModal, resetPasswordModal }
})

export const useCompaniesStore = {
  Users
}
