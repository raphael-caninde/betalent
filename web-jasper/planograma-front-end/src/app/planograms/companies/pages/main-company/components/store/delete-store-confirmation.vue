<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useDeleteStoreTenant } from '@/app/planograms/companies/model/hooks/use-delete-store-tenant'
import { useDeleteStoreWebJasper } from '@/app/planograms/companies/model/hooks/use-delete-store-webjasper'
import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

interface DeleteProps {
  storeName?: string
}

const { storeName } = defineProps<DeleteProps>()
const isDeleteModalOpen = defineModel<boolean>('isDeleteModalOpen')

const confirmationText = ref('')
const isInvalid = ref(false)

const isConfirmed = computed(() => {
  return confirmationText.value === 'Excluir loja'
})

const closeModal = () => {
  confirmationText.value = ''
  isInvalid.value = false
  isDeleteModalOpen.value = false
}

const confirmDelete = () => {
  if (isConfirmed.value) {
    handleDelete()
    closeModal()
  } else {
    isInvalid.value = true
  }
}

const { mutateAsync: deleteStoreTenant } = useDeleteStoreTenant()
const { mutateAsync: deleteStoreWebJasper } = useDeleteStoreWebJasper()

const { isTenant, isWebjasper } = useVerifyUserGroup()
const router = useRouter()
const { storeId, companyId } = router.currentRoute.value.params

const handleDelete = async () => {
  if (storeId) {
    if (isTenant.value) {
      await deleteStoreTenant({ storeId: Number(storeId), storeName: storeName || '' })
    } else if (isWebjasper.value) {
      await deleteStoreWebJasper({
        companyId: Number(companyId),
        storeId: Number(storeId),
        storeName: storeName || ''
      })
    }
    isDeleteModalOpen.value = false
    router.push(`/planogramas/empresa/${companyId}`)
  }
}
</script>

<template>
  <Dialog
    v-model:visible="isDeleteModalOpen"
    modal
    :header="`Tem certeza que deseja excluir a loja ${storeName}?`"
    class="!rounded-lg max-sm:w-[90dvw]"
    @hide="closeModal"
  >
    <template #default>
      <div class="max-w-[560px] mx-auto">
        <div class="flex flex-col gap-11 flex-1">
          <div class="flex items-start gap-4">
            <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Ao excluir esta loja, todos os usuários e dados desta filial serão apagados e não terá
              como desfazer essa ação.
            </p>
          </div>

          <div class="flex flex-col gap-4">
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Escreva "Excluir loja" e confirme
            </p>
            <InputText
              v-model="confirmationText"
              placeholder="Excluir loja"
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
            @click="closeModal"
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
            @click="confirmDelete"
          >
            Excluir
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>
