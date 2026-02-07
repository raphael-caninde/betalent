<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { FlagsHooks } from '@/app/planograms/companies/model/hooks/flags-hooks'
import { useGetCep } from '@/core/model/hooks/use-cep'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useCreateStoreTenant } from '../../../../model/hooks/use-create-store-tenant'
import { useCreateStoreWebJasper } from '../../../../model/hooks/use-create-store-webjasper'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const initialForm = {
  name: '',
  cnpj: '',
  codeERP: '',
  flagId: undefined,
  email: '',
  postalCode: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: ''
}
const formState = ref({ ...initialForm })

const rules = computed(() => ({
  email: {},
  codeERP: {
    required: Validators.required('ID da loja no ERP é obrigatório')
  },
  name: {
    required: Validators.required('Nome é obrigatório')
  },
  cnpj: {},
  postalCode: {},
  street: {},
  number: {},
  neighborhood: {},
  city: {},
  state: {}
}))

const validateForm = useVuelidate(rules, formState)

const { data: flagsTenant } = FlagsHooks.tenant.useGetFlags(isTenant)
const { data: flagsWebjasper } = FlagsHooks.webjasper.useGetFlags(Number(companyId), isWebjasper)
const { mutateAsync: createStoreTenant } = useCreateStoreTenant()
const { mutateAsync: createStoreWebJasper } = useCreateStoreWebJasper()

const isVisibleStoreModal = defineModel<boolean>('isVisibleStoreModal')

const flags = computed(() => {
  return flagsTenant.value || flagsWebjasper.value
})

const cepParams = computed(() => {
  return { cep: formState.value.postalCode }
})
const { data: addressData } = useGetCep(cepParams)

watch(addressData, (newAddress) => {
  if (newAddress) {
    formState.value.street = newAddress.completeAddress || ''
    formState.value.neighborhood = newAddress.neighborhood || ''
    formState.value.city = newAddress.city || ''
    formState.value.state = newAddress.state || ''
  }
})

const onSubmit = async (e: Event) => {
  e.preventDefault()
  const valid = await validateForm.value.$validate()
  if (!valid) return
  if (isTenant.value) {
    createStoreTenant(formState.value)
  } else if (isWebjasper.value) {
    createStoreWebJasper({ companyId: Number(companyId), storeData: formState.value })
  }
  isVisibleStoreModal.value = false
}

function resetForm() {
  formState.value = { ...initialForm }
  validateForm.value.$reset()
}
</script>

<template>
  <Dialog
    modal
    unstyled
    v-model:visible="isVisibleStoreModal"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    @hide="resetForm"
    class="max-md:h-screen md:max-h-screen w-full max-w-6xl bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row w-full justify-between items-center p-5 max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="text-2xl mx-auto font-bold text-neutral-600 dark:text-neutral-400 max-md:text-xl max-md:font-bold"
      >
        CADASTRAR LOJA
      </p>
      <button>
        <i @click="isVisibleStoreModal = false" class="pi pi-times dark:text-neutral-200"></i>
      </button>
    </div>
    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 overflow-y-auto"
      style="max-height: calc(100vh - 12rem)"
    >
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome da Loja</label>
          <InputText
            id="name"
            type="text"
            placeholder="Nome da Loja"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.name.$model"
            :invalid="validateForm.name.$error"
          />
          <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.name.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="cnpj" class="dark:text-neutral-50 text-nowrap">CNPJ</label>
          <InputText
            fluid
            id="cnpj"
            type="text"
            placeholder="CNPJ"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.cnpj.$model"
            :invalid="validateForm.cnpj.$error"
          />
          <span v-if="validateForm.cnpj.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.cnpj.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="codeERP" class="dark:text-neutral-50 text-nowrap">ID da Loja no ERP</label>
          <InputText
            id="codeERP"
            type="text"
            placeholder="ID da Loja no ERP"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.codeERP.$model"
            :invalid="validateForm.codeERP.$error"
          />
          <span v-if="validateForm.codeERP.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.codeERP.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="flagId" class="dark:text-neutral-50 text-nowrap">Bandeira</label>
          <Dropdown
            v-model="formState.flagId"
            :options="flags?.data"
            optionLabel="name"
            option-value="id"
            placeholder="Selecione"
            editable
            class="h-9 mt-2 rounded-lg"
          />
        </div>

        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap">Email</label>
          <InputText
            id="email"
            v-model="validateForm.email.$model"
            :invalid="validateForm.email.$error"
            placeholder="hello@example.com"
            class="h-9 mt-2 !rounded-lg"
          />
          <span v-if="validateForm.email.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.email.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="postalCode" class="dark:text-neutral-50 text-nowrap">CEP</label>
          <InputText
            fluid
            id="postalCode"
            placeholder="Cep"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.postalCode"
            :invalid="validateForm?.postalCode.$error"
          />
          <span v-if="validateForm.postalCode.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.postalCode.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="street" class="dark:text-neutral-50 text-nowrap">Endereço</label>
          <InputText
            fluid
            id="street"
            placeholder="Endereço"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.street"
          />
          <span v-if="validateForm.street.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.street.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="number" class="dark:text-neutral-50 text-nowrap">Nº</label>
          <InputText
            fluid
            id="number"
            placeholder="Número"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.number"
          />
          <span v-if="validateForm.number.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.number.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="neighborhood" class="dark:text-neutral-50 text-nowrap">Bairro</label>
          <InputText
            fluid
            id="neighborhood"
            placeholder="Bairro"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.neighborhood"
          />
          <span v-if="validateForm.neighborhood.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.neighborhood.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="city" class="dark:text-neutral-50 text-nowrap">Cidade</label>
          <InputText
            fluid
            id="city"
            placeholder="Cidade"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.city"
          />
          <span v-if="validateForm.city.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.city.$errors[0]?.$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="state" class="dark:text-neutral-50 text-nowrap">Estado</label>
          <InputText
            fluid
            id="state"
            placeholder="Estado"
            type="text"
            class="h-9 mt-2 rounded-lg"
            v-model="formState.state"
          />
          <span v-if="validateForm.state.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.state.$errors[0]?.$message }}
          </span>
        </div>
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md: justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          severity="contrast"
          @click="isVisibleStoreModal = false"
          class="w-full md:w-48 h-12 md:h-9"
          rounded
          label="Cancelar"
        />

        <Button
          type="submit"
          class="w-full md:w-48 h-12 md:h-9 text-nowrap"
          rounded
          label="Cadastrar"
        />
      </div>
    </form>
  </Dialog>
</template>
