<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useCreateGroupTenant } from '../../../../model/hooks/use-create-group-tenant'
import { useCreateGroupWebJasper } from '../../../../model/hooks/use-create-group-webjasper'

const { isTenant } = useVerifyUserGroup()

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const isVisibleRegisterGroup = defineModel<boolean>('isVisibleRegisterGroup')

const formState = ref({
  name: ''
})

const rules = computed(() => ({
  name: {
    required: Validators.required('Nome do perfil é obrigatório.')
  }
}))

const validateForm = useVuelidate(rules, formState)

const { mutate: createGroupTenant } = useCreateGroupTenant()
const { mutate: createGroupWebJasper } = useCreateGroupWebJasper()

const closeModal = () => {
  isVisibleRegisterGroup.value = false
  formState.value = {
    name: ''
  }
  validateForm.value.$reset()
}

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return

  if (isTenant.value) {
    createGroupTenant(formState.value)
  } else {
    createGroupWebJasper({
      companyId: Number(companyId),
      groupData: formState.value
    })
  }

  closeModal()
}
</script>

<template>
  <Dialog
    modal
    unstyled
    v-model:visible="isVisibleRegisterGroup"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="max-md:h-screen md:max-h-screen w-full md:max-w-md bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row w-full justify-between items-center p-5 max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="text-lg font-semibold text-neutral-700 dark:text-neutral-300 max-md:text-xl max-md:font-bold"
      >
        Novo Perfil de Acesso
      </p>
      <button>
        <i @click="closeModal" class="pi pi-times dark:text-neutral-200"></i>
      </button>
    </div>

    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 overflow-y-auto"
      style="max-height: calc(100vh - 12rem)"
    >
      <div class="w-full gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome do Perfil</label>
          <InputText
            fluid
            id="name"
            type="text"
            placeholder="Digite o nome aqui..."
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.name.$model"
            :invalid="validateForm.name.$error"
          />
          <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.name.$errors[0].$message }}
          </span>
        </div>
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md:justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          severity="contrast"
          @click="closeModal"
          class="w-full md:w-48 h-12 md:h-9"
          rounded
          label="Cancelar"
        />

        <Button
          type="submit"
          class="w-full md:w-48 h-12 md:h-9 md:text-nowrap"
          rounded
          label="Continuar"
        />
      </div>
    </form>
  </Dialog>
</template>
