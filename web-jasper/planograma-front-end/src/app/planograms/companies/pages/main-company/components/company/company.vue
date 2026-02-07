<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import MultiSelect from 'primevue/multiselect'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import type { CompanyTenant } from '@/app/planograms/companies/infra/company-service'
import { useGetSupports } from '@/app/planograms/companies/model/hooks/use-get-supports'
import type { CompanySupports } from '@/app/planograms/companies/model/models/company'
import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { formatCNPJ } from '@/core/infra/helpers/format-cnpj-helper'
import { useGetCep } from '@/core/model/hooks/use-cep'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useGetCompanyTenant } from '../../../../model/hooks/use-get-company-tenant'
import { useGetCompanyWebjasper } from '../../../../model/hooks/use-get-company-webjasper'
import { useUpdateCompany } from '../../../../model/hooks/use-update-company'
import { useUpdateCompanyImage } from '../../../../model/hooks/use-update-company-image'
import { useUpdateCompanyImageTenant } from '../../../../model/hooks/use-update-company-image-tenant'
import { useUpdateCompanyTenant } from '../../../../model/hooks/use-update-company-tenant'
import FooterTabs from './footer-tabs.vue'

const { data: me } = useGetMe()

const isTenantUser = useVerifyUserGroup().isTenant

const { isWebjasper } = useVerifyUserGroup()

const isTenant = computed(() => {
  return !!me?.value?.group?.id
})

const router = useRouter()
const { companyId } = router.currentRoute.value.params
const { data: companyTentantData } = useGetCompanyTenant(isTenant)
const { data: companyWebjasperData } = useGetCompanyWebjasper(Number(companyId), isWebjasper)

onMounted(() => {
  companyData.value = companyTentantData.value || companyWebjasperData.value
})

watch([companyTentantData, companyWebjasperData], () => {
  companyData.value = companyTentantData.value || companyWebjasperData.value
})

const { data: supportsWebjasperData } = useGetSupports(isWebjasper)

onMounted(() => {
  supportData.value = supportsWebjasperData.value
})

watch([supportsWebjasperData], () => {
  supportData.value = supportsWebjasperData.value
})

const companyData = ref()

const supportData = ref()

const { mutate: updateCompany } = useUpdateCompany()
const { mutateImage: updateCompanyImage } = useUpdateCompanyImage()

const { mutate: updateCompanyTenant } = useUpdateCompanyTenant()
const { mutateImage: updateCompanyImageTenant } = useUpdateCompanyImageTenant()

const imageFile = ref<File | null>(null)

const formState = ref({
  cnpj: '',
  businessName: '',
  name: '',
  responsiblePerson: '',
  phone: '',
  email: '',
  postalCode: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  storeCount: '',
  userCount: '',
  selectedSupports: [] as CompanySupports[],
  image: ''
})

const selectedSupportIds = computed<number[]>({
  get: () => formState.value.selectedSupports.map((s) => s.id),
  set: (ids: number[]) => {
    formState.value.selectedSupports = ids.map((id) => {
      const support = supportData.value.find((s: CompanySupports) => s.id === id)
      return support ? { id: support.id, name: support.name } : { id, name: '' }
    })
  }
})

const originalState = ref({ ...formState.value })

watch(companyData, (newData) => {
  if (newData) {
    const companyTenantData = newData.data as CompanyTenant
    formState.value = {
      ...formState.value,
      ...companyTenantData,
      postalCode: companyTenantData?.postalCode,
      street: companyTenantData?.street,
      number: companyTenantData?.number,
      selectedSupports: companyTenantData?.selectedSupports || [{ id: 0, name: '' }]
    }
    originalState.value = { ...formState.value }
  }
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

const isEditing = ref(false)

const startEditing = () => {
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
  formState.value = { ...originalState.value }
}

const handleImageUpload = (event: FileUploadSelectEvent) => {
  const file = event.files[0]
  if (!file) return

  imageFile.value = file

  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target) {
      formState.value.image = e.target.result as string
    }
  }
  reader.readAsDataURL(file)
}

const saveChanges = async () => {
  const isValid = await validateForm.value.$validate()
  if (!isValid) return

  isEditing.value = false
  originalState.value = { ...formState.value }

  if (isWebjasper.value) {
    updateCompany({ companyId: Number(companyId), companyData: formState.value })

    if (imageFile.value instanceof File) {
      updateCompanyImage({ companyId: Number(companyId), companyData: { image: imageFile.value } })
    }
  } else {
    updateCompanyTenant(formState.value)

    if (imageFile.value instanceof File) {
      updateCompanyImageTenant({ image: imageFile.value })
    }
  }
}

const onSubmit = async () => {
  await saveChanges()
}

const rules = computed(() => ({
  cnpj: {
    minLength: Validators.minLength(14, 'CNPJ Inválido')
  },
  businessName: {
    string: Validators.string('')
  },
  name: {
    string: Validators.string('')
  },
  phone: {
    phone: Validators.phone('Digite um telefone válido'),
    minLength: Validators.minLength(11, 'O campo telefone deve ter pelo menos 11 caracteres.')
  },
  email: {
    email: Validators.email('Digite um email válido')
  },
  postalCode: {
    postalCode: Validators.postalCode('Digite um CEP válido')
  }
}))

const validateForm = useVuelidate(rules, formState)
</script>
<template>
  <div class="flex flex-col overflow-hidden rounded-xl">
    <FooterTabs
      :companyId="companyData?.data.id"
      :companyName="companyData?.data.name"
      v-model:is-editing="isEditing"
      @start-editing="startEditing"
      @cancel-editing="cancelEditing"
      @save-changes="saveChanges"
    />

    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 bg-neutral-50 dark:bg-neutral-950"
    >
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-4">
        <div class="flex flex-col min-w-64">
          <label for="cnpj" class="dark:text-neutral-50 text-nowrap">CNPJ</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="cnpj"
              placeholder="CNPJ"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.cnpj"
              :disabled="isTenantUser"
              :invalid="validateForm.cnpj.$error"
            />
            <span v-if="validateForm.cnpj.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.cnpj.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ formatCNPJ(formState.cnpj) || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="businessName" class="dark:text-neutral-50 text-nowrap">Razão Social</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="businessName"
              placeholder="Razão Social"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.businessName"
              :disabled="isTenantUser"
              :invalid="validateForm.businessName.$error"
            />
            <span v-if="validateForm.businessName.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.businessName.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ formState.businessName || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nome Fantasia</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="name"
              placeholder="Nome Fantasia"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.name"
              :disabled="!isEditing"
              :invalid="validateForm.name.$error"
            />
            <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.name.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.name || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="responsiblePerson" class="dark:text-neutral-50 text-nowrap"
            >Pessoa Responsável</label
          >
          <div v-if="isEditing">
            <InputText
              fluid
              id="responsiblePerson"
              placeholder="Nome da Pessoa Responsável"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.responsiblePerson"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{ formState.responsiblePerson || '-' }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="phone" class="dark:text-neutral-50 text-nowrap">Telefone</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="phone"
              placeholder="( ) -"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.phone"
              :disabled="!isEditing"
              :invalid="validateForm.phone.$error"
            />
            <span v-if="validateForm.phone.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.phone.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.phone || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="email" class="dark:text-neutral-50 text-nowrap">Email</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="email"
              placeholder="hello@example.com"
              type="email"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.email"
              :disabled="!isEditing"
              :invalid="validateForm.email.$error"
            />
            <span v-if="validateForm.email.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.email.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.email || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="postalCode" class="dark:text-neutral-50 text-nowrap">CEP</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="postalCode"
              placeholder="Cep"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.postalCode"
              :disabled="!isEditing"
              :invalid="validateForm.postalCode.$error"
            />
            <span v-if="validateForm.postalCode.$error" class="text-danger-400 text-sm pt-1">
              {{ validateForm.postalCode.$errors[0].$message }}
            </span>
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.postalCode || '-' }}</p>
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
              v-model="formState.street"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.street || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="number" class="dark:text-neutral-50 text-nowrap">Nº</label>
          <div v-if="isEditing">
            <InputText
              fluid
              id="number"
              placeholder="Número"
              type="text"
              class="h-9 mt-2 rounded-lg"
              v-model="formState.number"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.number || '-' }}</p>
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
              v-model="formState.neighborhood"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.neighborhood || '-' }}</p>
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
              v-model="formState.city"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.city || '-' }}</p>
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
              v-model="formState.state"
              :disabled="!isEditing"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.state || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="storeCount" class="dark:text-neutral-50 text-nowrap">Nº de Lojas</label>
          <div v-if="isEditing">
            <Select
              v-model="formState.storeCount"
              :options="Array.from({ length: 100 }, (_, i) => i + 1)"
              placeholder="Selecione ou digite"
              editable
              class="h-9 mt-2 rounded-lg w-full"
              :disabled="isTenantUser"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.storeCount || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="userCount" class="dark:text-neutral-50 text-nowrap">Nº de Usuários</label>
          <div v-if="isEditing">
            <Dropdown
              v-model="formState.userCount"
              :options="Array.from({ length: 100 }, (_, i) => i + 1)"
              placeholder="Selecione ou digite"
              editable
              class="h-9 mt-2 rounded-lg w-full"
              :disabled="isTenantUser"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>{{ formState.userCount || '-' }}</p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="supports" class="dark:text-neutral-50 text-nowrap"
            >Analistas de categoria</label
          >
          <div v-if="isEditing">
            <MultiSelect
              v-model="selectedSupportIds"
              :options="isWebjasper ? supportData : formState.selectedSupports"
              optionLabel="name"
              optionValue="id"
              placeholder="Selecione ou digite"
              editable
              class="h-9 mt-2 rounded-lg w-full"
              :disabled="isTenantUser"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-else>
            {{
              formState.selectedSupports.length > 0
                ? formState.selectedSupports.map((support) => support.name).join(', ')
                : '-'
            }}
          </p>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="logo" class="dark:text-neutral-50 text-nowrap mb-2">Logo</label>

          <div
            class="relative w-full h-full card flex flex-col items-center justify-center mb-8"
            v-if="isEditing"
          >
            <FileUpload
              unstyled
              mode="basic"
              customUpload
              accept="image/*"
              @select="(e) => handleImageUpload(e)"
              auto
              class="absolute opacity-0 inset-0 w-full h-full"
              pt:input:class="hidden"
            />

            <Button
              unstyled
              label="Anexar Imagem"
              icon="pi pi-file-arrow-up"
              type="submit"
              class="font-medium rounded-full w-full h-12 lg:h-9 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
            />
          </div>
          <p class="mt-4 !text-neutral-500 text-sm" v-if="!formState.image">-</p>
          <img
            v-else
            :src="formState.image"
            class="w-20 h-20 object-contain rounded-[4px] mt-2"
            alt="Logo"
          />
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
:deep(.p-inputtext:disabled),
:deep(.p-inputtext.p-disabled) {
  background-color: #3f3f46 !important; /* softer */
  color: #a1a1aa !important; /* neutral text */
  opacity: 1 !important; /* remove washed-out look */
  border: none !important;
}
</style>
