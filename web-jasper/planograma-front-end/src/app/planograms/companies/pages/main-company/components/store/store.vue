<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import Select from 'primevue/select'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { FlagsHooks } from '@/app/planograms/companies/model/hooks/flags-hooks'
import { formatCNPJ } from '@/core/infra/helpers/format-cnpj-helper'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useGetStoreTenant } from '../../../../model/hooks/use-get-store-tenant'
import { useGetStoreWebJasper } from '../../../../model/hooks/use-get-store-webjasper'
import { useUpdateStoreTenant } from '../../../../model/hooks/use-update-store-tenant'
import { useUpdateStoreWebJasper } from '../../../../model/hooks/use-update-store-webjasper'
import StoreFooter from './store-footer.vue'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const router = useRouter()
const { storeId, companyId } = router.currentRoute.value.params
const { data: storeDataTenant } = useGetStoreTenant(Number(storeId), isTenant)
const { data: storeDataWebJasper } = useGetStoreWebJasper(
  Number(companyId),
  Number(storeId),
  isWebjasper
)

const storeData = computed(() => {
  return storeDataTenant.value || storeDataWebJasper.value
})

const { data: flags } = FlagsHooks.tenant.useGetFlags(isTenant)
const { mutate: updateStoreTenant } = useUpdateStoreTenant()
const { mutate: updateStoreWebJasper } = useUpdateStoreWebJasper()

const formState = ref({
  name: '',
  cnpj: '',
  codeERP: '',
  email: '',
  flagId: 0,
  postalCode: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: ''
})

const rules = computed(() => ({
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
  },
  codeERP: {
    required: Validators.required('ID da loja no ERP é obrigatório')
  },
  name: {
    required: Validators.required('Nome é obrigatório')
  },
  cnpj: {
    required: Validators.required('CNPJ é obrigatório'),
    minLength: Validators.minLength(14, 'CNPJ Inválido')
  },
  flagId: {
    required: Validators.required('Bandeira é obrigatório')
  },
  postalCode: {
    required: Validators.required('CEP é obrigatório')
  },
  street: {
    required: Validators.required('Endereço é obrigatório')
  },
  number: {
    required: Validators.required('Número é obrigatório')
  },
  neighborhood: {
    required: Validators.required('Bairro é obrigatório')
  },
  city: {
    required: Validators.required('Cidade é obrigatório')
  },
  state: {
    required: Validators.required('Estado é obrigatório')
  }
}))

const originalState = ref({ ...formState.value })

const isEditing = ref(false)

watch(storeData, (newData) => {
  if (newData) {
    const {
      flag: { id: flagId },
      address: { postalCode, street, number, neighborhood, state, city }
    } = newData.data

    formState.value = {
      postalCode,
      street,
      number,
      neighborhood,
      city,
      state,
      codeERP: `${newData.data?.codeErp || ''}`,
      cnpj: newData.data.cnpj,
      name: newData.data.name,
      email: newData.data.email,
      flagId: Number(flagId)
    }

    originalState.value = { ...formState.value }
  }
})

const validateForm = useVuelidate(rules, formState)

const onSubmit = async (e: Event) => {
  e.preventDefault()
  const isValid = await validateForm.value.$validate()
  if (!isValid) return

  isEditing.value = false
  originalState.value = { ...formState.value }

  if (isTenant.value) {
    updateStoreTenant({ id: Number(storeId as string), ...formState.value })
  } else {
    updateStoreWebJasper({
      companyId: Number(companyId),
      storeData: { id: Number(storeId as string), ...formState.value }
    })
  }
}

const isUserModalOpen = ref(false)

const openCreateUserModal = () => {
  isUserModalOpen.value = true
}
</script>

<template>
  <div class="flex flex-col overflow-hidden">
    <div class="mb-8">
      <Button class="!p-0 h-[24px]" link @click="$router.go(-1)">
        <i class="pi pi-arrow-left !text-[14px]"></i>
        <p class="underline font-medium">Voltar</p>
      </Button>
      <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
        {{ storeData?.data.name }}
      </h1>
    </div>

    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 bg-neutral-50 dark:bg-neutral-950 rounded-xl"
    >
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome da Loja</label>
          <div v-if="isEditing">
            <InputText
              fluid
              placeholder="Nome da Loja"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.name.$model"
            />
            <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.name.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.name || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="cnpj" class="dark:text-neutral-50 text-nowrap">CNPJ</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="cnpj"
              placeholder="CNPJ"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.cnpj.$model"
              :invalid="validateForm.cnpj.$error"
            />
            <span v-if="validateForm.cnpj.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.cnpj.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ formatCNPJ(storeData?.data.cnpj) }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="codeERP" class="dark:text-neutral-50 text-nowrap">ID da Loja no ERP</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="codeERP"
              placeholder="ID da Loja no ERP"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.codeERP.$model"
            />
            <span v-if="validateForm.codeERP.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.codeERP.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.codeErp || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="flag" class="dark:text-neutral-50 text-nowrap">Bandeira</label>
          <div v-if="isEditing">
            <Select
              v-model="validateForm.flagId.$model"
              :options="flags?.data"
              optionLabel="name"
              option-value="id"
              placeholder="Selecione"
              editable
              class="h-9 mt-2 rounded-lg"
            />
            <span v-if="validateForm.flagId.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.flagId.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.flag.name || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap">Email</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="email"
              placeholder="Email"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.email.$model"
            />
            <span v-if="validateForm.email.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.email.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.email || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="cep" class="dark:text-neutral-50 text-nowrap">CEP</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="cep"
              placeholder="CEP"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.postalCode.$model"
            />
            <span v-if="validateForm.postalCode.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.postalCode.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.postalCode || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="street" class="dark:text-neutral-50 text-nowrap">Endereço</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="street"
              placeholder="Endereço"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.street.$model"
            />
            <span v-if="validateForm.street.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.street.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.street || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="number" class="dark:text-neutral-50 text-nowrap">Nº</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="number"
              placeholder="Nº"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.number.$model"
            />
            <span v-if="validateForm.number.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.number.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.number || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="neighborhood" class="dark:text-neutral-50 text-nowrap">Bairro</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="neighborhood"
              placeholder="Bairro"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.neighborhood.$model"
            />
            <span v-if="validateForm.neighborhood.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.neighborhood.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.neighborhood || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="city" class="dark:text-neutral-50 text-nowrap">Cidade</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="city"
              placeholder="Cidade"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.city.$model"
            />
            <span v-if="validateForm.city.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.city.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.city || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="state" class="dark:text-neutral-50 text-nowrap">Estado</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="state"
              placeholder="Estado"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="validateForm.state.$model"
            />
            <span v-if="validateForm.state.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.state.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ storeData?.data.address.state || '-' }}
          </p>
        </div>
      </div>

      <StoreFooter
        :storeId="storeData?.data.id"
        :storeName="storeData?.data.name"
        v-model:is-editing="isEditing"
        v-model:form-state="formState"
        v-model:original-state="originalState"
      />
    </form>

    <div v-if="isEditing">
      <Button
        @click="openCreateUserModal"
        unstyled
        class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
      >
        <div class="pi pi-plus dark:text-neutral-950" />
      </Button>
    </div>
  </div>
</template>
