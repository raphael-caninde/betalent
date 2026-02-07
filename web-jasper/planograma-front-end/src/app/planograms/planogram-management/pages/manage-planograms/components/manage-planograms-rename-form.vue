<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'

import { useManagePlanogramRegister } from '@/app/planograms/planogram-management/model/hooks/use-manage-planogram-register'
import type { ManagePlanogramsRenameFormParams } from '@/app/planograms/planogram-management/model/models/manage-planograms'
import { Validators } from '@/core/model/validators'

const formParams = defineModel<ManagePlanogramsRenameFormParams>('formParams')

const formState = ref({
  name: '',
  tenantId: -1,
  planogramId: -1
})

const rules = computed(() => ({
  name: {
    required: Validators.required('Você precisa de uma nova nomenclatura para salvar'),
    minLength: Validators.minLength(3, 'Nome Inválido')
  },
  tenantId: Validators.isValidSelect('Campo inválido'),
  planogramId: Validators.isValidSelect('Campo inválido')
}))

const validateForm = useVuelidate(rules, formState)

const { mutateAsync: managePlanogramRegister } = useManagePlanogramRegister()

watch([formParams], () => {
  formState.value.planogramId = formParams.value!.planogramId
  formState.value.tenantId = formParams.value!.tenantId
  formState.value.name = ''
  validateForm.value.$reset()
})

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return
  managePlanogramRegister(formState.value)
  isVisibleRequestManagePlanogram.value = false
}

const isVisibleRequestManagePlanogram = defineModel<boolean>('isVisibleDialog')

function closeDialog() {
  isVisibleRequestManagePlanogram.value = false
}
</script>

<template>
  <Dialog
    modal
    unstyled
    v-model:visible="isVisibleRequestManagePlanogram"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="max-h-screen max-md:w-full max-md:h-full bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row justify-between items-center p-5 max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="text-base max-md:text-neutral-600 max-md:dark:text-neutral-300 dark:text-neutral-50 max-md:text-xl max-md:font-bold font-semibold"
      >
        Renomear Planograma
      </p>
      <button>
        <i @click="closeDialog" class="pi pi-times dark:text-neutral-200"></i>
      </button>
    </div>
    <form
      @submit="onSubmit"
      class="max-h-[calc(100vh-12rem)] flex flex-wrap p-5 pb-0 max-md:mb-0 overflow-y-auto overflow-x-hidden"
    >
      <div class="flex flex-1 flex-col gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap"
            >Nova nomenclatura do Planograma</label
          >
          <InputText
            id="email"
            type="type"
            v-model="formState.name"
            @blur="validateForm.name.$touch"
            :invalid="validateForm.name.$error"
            placeholder="Escreva aqui..."
            class="h-9 mt-2 !rounded-lg dark:!border-neutral-600"
          />
          <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.name.$errors[0]?.$message }}
          </span>
        </div>

        <div
          class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md: justify-end gap-8 sm:col-span-2 xl:col-start-3"
        >
          <Button
            unstyled
            severity="secondary"
            @click="closeDialog"
            class="rounded-full w-full md:w-48 h-12 md:h-9 border-[1px] border-neutral-500 text-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800 hover:bg-neutral-300"
          >
            Cancelar
          </Button>
          <Button
            unstyled
            @click="onSubmit"
            class="rounded-full w-full md:w-48 h-12 md:h-9 text-neutral-50 dark:text-neutral-950 bg-primary-500 hover:bg-primary-700 md:text-nowrap"
          >
            Salvar
          </Button>
        </div>
      </div>
    </form>
  </Dialog>
</template>
