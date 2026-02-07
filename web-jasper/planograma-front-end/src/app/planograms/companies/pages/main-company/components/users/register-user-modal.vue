<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'
import { useCompaniesStore } from '@/core/stores/companies-store'
import { UsersHooksFactory } from '@/infra/hooks/HTTP/planograms/users-hooks'

import { useGetGroupsTenant } from '../../../../model/hooks/use-get-groups-tenant'
import { useGetGroupsWebJasper } from '../../../../model/hooks/use-get-groups-webjasper'
import { useGetStoresTenant } from '../../../../model/hooks/use-get-stores-tenant'
import { useGetStoresWebJasper } from '../../../../model/hooks/use-get-stores-webjasper'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const { registerUserModal, userSelected } = storeToRefs(useCompaniesStore.Users())

const router = useRouter()
const { companyId } = router.currentRoute.value.params

const params = computed(() => {
  return {
    paginate: false
  }
})

const { data: storesTenant } = useGetStoresTenant(isTenant, params)
const { data: storesWebJasper } = useGetStoresWebJasper(Number(companyId), isWebjasper, params)
const { data: groupsTenant } = useGetGroupsTenant(isTenant)
const { data: groupsWebJasper } = useGetGroupsWebJasper(Number(companyId), isWebjasper)

const groups = computed(() => {
  return groupsTenant.value || groupsWebJasper.value
})

const stores = computed(() => {
  return storesTenant.value || storesWebJasper.value
})

const formState = ref<{
  name: string
  email: string
  groupId: string
  storeIds: number[]
  isStockoutEmail: boolean
}>({
  name: userSelected?.value?.name || '',
  email: userSelected?.value?.email || '',
  groupId: userSelected?.value?.group.id || '',
  storeIds: [],
  isStockoutEmail: false
})

const rules = computed(() => ({
  name: {
    required: Validators.required('Nome é obrigatório.')
  },
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
  },
  groupId: {
    required: Validators.required('Perfil do usuário é obrigatório.')
  }
}))

const validateForm = useVuelidate(rules, formState)

const { useUpdate, useCreate } = UsersHooksFactory()

const { mutate: create } = useCreate()

const { mutate: update } = useUpdate()

const closeModal = () => {
  registerUserModal.value = false
  formState.value = {
    name: '',
    email: '',
    groupId: '',
    storeIds: [],
    isStockoutEmail: false
  }
  userSelected.value = undefined
  validateForm.value.$reset()
}

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return

  if (userSelected?.value) {
    update({
      companyId: Number(companyId),
      id: userSelected.value.id,
      ...formState.value
    })
  } else {
    create({
      companyId: Number(companyId),
      ...formState.value
    })
  }

  closeModal()
}

watch(
  userSelected,
  (newUser) => {
    const storeIdsFilter = newUser?.stores.map(({ id }) => {
      return id
    })
    if (newUser) {
      formState.value = {
        name: newUser.name || '',
        email: newUser.email || '',
        groupId: newUser.group.id || '',
        storeIds: [...storeIdsFilter!],
        isStockoutEmail: newUser.isEmailEnabled
      }
    } else {
      formState.value = {
        name: '',
        email: '',
        groupId: '',
        storeIds: [],
        isStockoutEmail: false
      }
    }
  },
  { immediate: true }
)
</script>

<template>
  <Dialog
    modal
    unstyled
    v-model:visible="registerUserModal"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="max-md:h-screen md:max-h-screen w-full max-w-6xl bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row w-full justify-between items-center p-5 max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="text-base max-md:text-neutral-600 max-md:dark:text-neutral-300 dark:text-neutral-50 max-md:text-xl max-md:font-bold"
      >
        {{ userSelected ? 'EDITAR USUÁRIO' : 'CADASTRAR USUÁRIO' }}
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
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome</label>
          <InputText
            fluid
            id="name"
            type="text"
            placeholder="Nome"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.name.$model"
            :invalid="validateForm.name.$error"
          />
          <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.name.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap">Email</label>
          <div>
            <InputText
              fluid
              id="email"
              placeholder="Email"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.email"
            />
            <span v-if="validateForm.email.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.email.$errors[0].$message }}
            </span>
          </div>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="groupName" class="dark:text-neutral-50 text-nowrap">Perfil do usuário</label>
          <div>
            <Select
              v-model="formState.groupId"
              :options="groups?.data"
              optionLabel="name"
              option-value="id"
              placeholder="Selecione"
              editable
              class="h-9 mt-2 rounded-lg"
            />
            <span v-if="validateForm.groupId.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.groupId.$errors[0].$message }}
            </span>
          </div>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="storeIds" class="dark:text-neutral-50 text-nowrap">Loja</label>
          <div>
            <MultiSelect
              v-model="formState.storeIds"
              :options="stores?.data"
              optionLabel="name"
              option-value="id"
              placeholder="Selecione"
              editable
              class="h-9 mt-2 rounded-lg"
              fluid
            />
          </div>
        </div>

        <div class="flex flex-row items-end gap-2 min-w-64">
          <Checkbox v-model="formState.isStockoutEmail" inputId="isStockoutEmail" binary />
          <label class="text-xs text-neutral-500" for="i-agree">
            Este usuário receberá e-mail de ruptura</label
          >
        </div>
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md:justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          severity="contrast"
          @click="closeModal"
          class="w-full md:w-48 h-12 md:h-9"
          label="Cancelar"
          rounded
        />

        <Button
          type="submit"
          rounded
          class="w-full md:w-48 h-12 md:h-9"
          :label="userSelected ? 'Salvar' : 'Cadastrar'"
        />
      </div>
    </form>
  </Dialog>
</template>
