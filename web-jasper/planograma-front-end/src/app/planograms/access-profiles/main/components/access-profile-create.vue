<script setup lang="tsx">
import { ref } from 'vue'

import { AccessProfilesHooksFactory } from '@/infra/hooks/HTTP/planograms/access-profiles-hooks'

interface CreateAcessProfileModal {
  isVisible: boolean
  companyId: number
}

const createAcessProfileModal = defineModel<CreateAcessProfileModal>('createAcessProfileModal', {
  default: { isVisible: false, companyId: 0 }
})

const { useCreate } = AccessProfilesHooksFactory()

const { mutateAsync: createAccessProfile } = useCreate()

const name = ref()

async function handleCreateAccessProfile() {
  await createAccessProfile({
    companyId: createAcessProfileModal.value.companyId,
    name: name.value
  })

  createAcessProfileModal.value.isVisible = false
}

function reset() {
  createAcessProfileModal.value = {
    companyId: 0,
    isVisible: false
  }

  name.value = undefined
}
</script>

<template>
  <Dialog
    @hide="reset"
    v-model:visible="createAcessProfileModal.isVisible"
    modal
    header="Novo Perfil de Acesso"
  >
    <div class="pb-10">
      <p class="mb-3">Nome do Perfil</p>
      <InputText v-model="name" fluid placeholder="Digite o nome aqui..." />
    </div>

    <template #footer>
      <div class="flex gap-8">
        <Button
          class="!w-[200px] !h-10"
          rounded
          label="Cancelar"
          severity="secondary"
          @click="createAcessProfileModal.isVisible = false"
        />
        <Button
          class="!w-[200px] !h-10"
          rounded
          label="Continuar"
          @click="handleCreateAccessProfile"
        />
      </div>
    </template>
  </Dialog>
</template>
