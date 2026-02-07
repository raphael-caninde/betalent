<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import { useCompaniesStore } from '@/core/stores/companies-store'
import { UsersHooksFactory } from '@/infra/hooks/HTTP/planograms/users-hooks'
import type { User } from '@/infra/models/planogram/users-models'

const { deleteUserModal, userSelected } = storeToRefs(useCompaniesStore.Users())

const router = useRouter()

const { companyId } = router.currentRoute.value.params

const { useDelete } = UsersHooksFactory()

const { mutate: deleteUser } = useDelete()

const handleDelete = (user: User) => {
  if (!user) return

  deleteUser({
    companyId: Number(companyId),
    userId: Number(user.id)
  })

  deleteUserModal.value = false
}

const confirmationText = ref('')
const isInvalid = ref(false)

const isConfirmed = computed(() => {
  return confirmationText.value === 'Excluir usuário'
})
</script>

<template>
  <Dialog
    v-model:visible="deleteUserModal"
    modal
    :header="`Tem certeza que deseja excluir o usuário ${userSelected?.name}?`"
    class="!rounded-lg max-sm:w-[90dvw]"
  >
    <template #default>
      <div class="max-w-[560px] mx-auto">
        <div class="flex flex-col gap-11 flex-1">
          <div class="flex items-start gap-4">
            <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Ao excluir este usuário, se perderá todos os dados vinculados a este usuário e não
              terá como desfazer essa ação.
            </p>
          </div>

          <div class="flex flex-col gap-4">
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Escreva ”Excluir usuário” e confirme
            </p>
            <InputText
              v-model="confirmationText"
              placeholder="Excluir usuário"
              class="w-full"
              :class="{ 'border-red-500': isInvalid }"
            />
            <div v-if="isInvalid" class="text-red-500 text-sm">
              O texto digitado não corresponde ao esperado.
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-4 mt-8">
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 border border-neutral-400 dark:border-neutral-600 bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600"
            @click="deleteUserModal = false"
          >
            Cancelar
          </Button>
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 text-white transition-colors"
            :class="{
              'bg-red-500 hover:bg-red-600': isConfirmed,
              'bg-red-300 opacity-50 cursor-not-allowed': !isConfirmed
            }"
            :disabled="!isConfirmed"
            @click="() => handleDelete(userSelected!)"
          >
            Excluir
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>
