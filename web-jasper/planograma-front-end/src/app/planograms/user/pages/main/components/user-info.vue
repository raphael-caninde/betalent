<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import { useGetStoresFilterTenant } from '@/core/model/hooks/filters-tenant/use-get-stores-filter-tenant'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useUserProfileActions } from '../../../model/hooks/user-profile-hooks'
import FooterUser from './footer-user.vue'

interface User {
  businessName: string
  storeName: number[]
  userProfile: string
  name: string
  email: string
  isActive: boolean
}

const { data: me } = useGetMe()

const tenantParams = computed(() => {
  return { userId: me!.value!.id }
})

const { userProfileActions } = useUserProfileActions()
const { isTenant } = useVerifyUserGroup()
const { data: userData } = userProfileActions.tenant.getById(tenantParams)
const { mutate: updateUserProfile } = userProfileActions.tenant.update()

//const { data: userDataWebjasper } = userProfileActions.webjasper.getById(webjasperParams)

const formState = ref<User>({
  businessName: '',
  storeName: [],
  userProfile: '',
  name: '',
  email: '',
  isActive: false
})

const originalState = ref({ ...formState.value })

watch(userData, (newData) => {
  if (!newData) return
  const user = newData

  formState.value = {
    businessName: user.name || '',
    storeName: user.stores.map(({ id }) => {
      return id
    }),
    userProfile: user.group.name || '',
    name: user.name || '',
    email: user.email || '',
    isActive: user.is_active
  }

  originalState.value = { ...formState.value }
})

const isEditing = ref(false)

const startEditing = () => {
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
  formState.value = { ...originalState.value }

  originalState.value = { ...formState.value }
}

const saveChanges = async () => {
  const isValid = await validateForm.value.$validate()
  if (!isValid) return

  isEditing.value = false

  updateUserProfile({
    userId: tenantParams.value.userId,
    userData: {
      name: formState.value.name,
      email: formState.value.email,
      is_active: formState.value.isActive,
      store_ids: formState.value.storeName
    }
  })
}

const onSubmit = () => {
  saveChanges()
}

const rules = computed(() => ({
  name: {
    string: Validators.string('')
  },

  email: {
    email: Validators.email('Digite um email válido')
  }
}))

const { data: storesOptionsTenant } = useGetStoresFilterTenant(isTenant)

const validateForm = useVuelidate(rules, formState)
</script>

<template>
  <div>
    <FooterUser
      v-model:is-editing="isEditing"
      @start-editing="startEditing"
      @cancel-editing="cancelEditing"
      @save-changes="saveChanges"
    />

    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 bg-neutral-50 dark:bg-neutral-950 rounded-xl"
    >
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="businessName" class="dark:text-neutral-50 text-nowrap">Empresa</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="businessName"
              placeholder="Empresa"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.businessName"
              :disabled="isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.businessName || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label v-if="!isEditing" for="businessName" class="dark:text-neutral-50 text-nowrap"
            >Loja</label
          >
          <div v-if="isEditing">
            <FilterMultiselect
              title="Loja"
              placeholder="Selecione uma loja"
              :options="storesOptionsTenant"
              v-model="formState.storeName"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>loja 1</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="businessName" class="dark:text-neutral-50 text-nowrap"
            >Perfil do usuário</label
          >
          <div v-if="isEditing">
            <InputText
              fluid
              id="userProfile"
              placeholder="Perfil do usuário"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.userProfile"
              :disabled="isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.userProfile || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="businessName" class="dark:text-neutral-50 text-nowrap">Nome</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="name"
              placeholder="Nome"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.name"
              :disabled="!isEditing"
              :invalid="validateForm?.name.$error"
            />
            <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.nome.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.name || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="businessName" class="dark:text-neutral-50 text-nowrap">E-mail</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="email"
              placeholder="E-mail"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.email"
              :disabled="!isEditing"
              :invalid="validateForm.email.$error"
            />
            <span v-if="validateForm?.email.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.email.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.email || '-' }}</p>
        </div>
      </div>
    </form>
  </div>
</template>
