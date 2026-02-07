<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import CategoryOptions from '@/core/components/news/category-options.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'
import StoreOptions from '@/core/components/news/store-options.vue'
import { useStockoutEmailStore } from '@/core/stores/stockout-email.store'

import { ReceveingEmailHooksFactory } from '../../../infra/hooks/receveing-email-hooks'

const { createReceveingtEmailModal, selectReceveingEmail } = storeToRefs(useStockoutEmailStore())

const route = useRoute()
const companyId = computed(() => {
  return Number(route.query.companyId)
})

const { useCreate } = ReceveingEmailHooksFactory()

const { mutateAsync: createStockoutEmail } = useCreate()

interface FormState {
  name?: string
  email?: string
  storeId?: number
  category?: string
  confirmReciveReports?: boolean
}

const formState = ref<FormState>({
  name: undefined,
  email: undefined,
  storeId: undefined,
  category: undefined,
  confirmReciveReports: undefined
})

watch(
  selectReceveingEmail,
  () => {
    if (!selectReceveingEmail.value) return
    const { storeId, category, email } = selectReceveingEmail.value
    formState.value = {
      email,
      category,
      storeId: Number(storeId)
    }
  },
  { deep: true }
)

function closeDialog() {
  createReceveingtEmailModal.value = false
}

async function onSubmit(e: Event) {
  e.preventDefault()

  createStockoutEmail({
    category: formState.value.category!,
    companyId: companyId.value,
    email: formState.value.email!,
    name: formState.value.name!,
    storeId: formState.value.storeId!
  })

  createReceveingtEmailModal.value = false
}

function handleResetData() {
  formState.value = {
    name: undefined,
    email: undefined,
    storeId: undefined,
    category: undefined,
    confirmReciveReports: undefined
  }
  selectReceveingEmail.value = undefined
}

function handleOpenModal() {
  selectReceveingEmail.value = undefined
  handleResetData()
  createReceveingtEmailModal.value = true
}
</script>

<template>
  <ModalComponent
    v-model:visible="createReceveingtEmailModal"
    :header="selectReceveingEmail ? 'EDITAR USUÁRIO' : 'CADASTRAR USUÁRIO'"
    :hide="handleResetData"
  >
    <form class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <FormInputText v-model="formState.name" label="Nome" placeholder="Nome" />

        <FormInputText v-model="formState.email" label="Email" placeholder="Email" />

        <StoreOptions v-model="formState.storeId" :company-id="companyId" />

        <CategoryOptions v-model="formState.category" :company-id="companyId" />
      </div>

      <div class="flex items-center space-x-2 mt-2">
        <Checkbox binary v-model="formState.confirmReciveReports" inputId="receiveReports" />
        <label for="receiveReports" class="text-sm dark:text-neutral-600"
          >Este e-mail receberá relatórios por email</label
        >
      </div>
    </form>

    <template v-slot:footer>
      <div class="w-full flex gap-4 lg:justify-end lg:gap-8">
        <Button
          @click="closeDialog"
          label="Cancelar"
          outlined
          severity="contrast"
          rounded
          fluid
          class="!h-12 !w-full lg:max-w-[280px]"
        />

        <Button
          @click="onSubmit"
          type="submit"
          label="Cadastrar"
          rounded
          class="!h-12 !w-full lg:max-w-[280px]"
        />
      </div>
    </template>
  </ModalComponent>
  <Button
    @click="handleOpenModal"
    icon="pi pi-plus"
    rounded
    class="!fixed flex justify-center items-center !bottom-8 !right-8 border-[1px] !h-14 !w-14 text-neutral-50 dark:text-neutral-950"
  />
</template>
