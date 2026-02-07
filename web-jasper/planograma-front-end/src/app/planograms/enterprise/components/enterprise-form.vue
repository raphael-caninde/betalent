<script setup lang="tsx">
import { BxImageAdd } from '@kalimahapps/vue-icons'
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'

import FilterMultiselect from '@/core/components/filters/filter-multiselect.vue'
import FormInputCnpj from '@/core/components/inputs/form-input-cnpj.vue'
import FormInputPhone from '@/core/components/inputs/form-input-phone.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import { useGetCep } from '@/core/model/hooks/use-cep'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import { useGetSupports } from '../../companies/model/hooks/use-get-supports'
import { CompanyHooks } from '../infra/company-services'

const visible = ref(false)

const { isWebjasper } = useVerifyUserGroup()

const { data: supportsWebjasperData } = useGetSupports(isWebjasper)

const supportsWebjasperDataFormated = computed(
  () =>
    supportsWebjasperData.value?.map((support) => ({
      value: support.id.toString(),
      label: support.name
    })) ?? []
)

const { mutateAsync: createCompany } = CompanyHooks.webjasper.useCreateCompany()

const fileBody = ref<File>()

const initialFormState = {
  name: '',
  businessName: '',
  responsiblePerson: '',
  phone: '',
  cnpj: '',
  email: '',
  storeCount: '0',
  userCount: '0',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  postalCode: '',
  complement: '',
  user_id: [] as number[]
}

const formState = ref({ ...initialFormState })

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()

  if (!valid) return

  const bodyFormatted = {
    ...formState.value,
    image: fileBody.value!,
    userCount: formState.value.userCount,
    storeCount: formState.value.storeCount
  }

  await createCompany(bodyFormatted)
  visible.value = false
}

const rules = computed(() => ({
  name: {
    required: Validators.required('Nome Fantasia é obrigatória')
  },
  businessName: {
    required: Validators.required('Razão Social é obrigatório')
  },
  responsiblePerson: {
    required: Validators.required('Pessoa Responsável é obrigatório')
  },
  phone: {
    required: Validators.required('Telefone é obrigatório')
  },
  cnpj: {
    required: Validators.required('CNPJ é obrigatório')
  },
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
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
  },
  postalCode: {
    required: Validators.required('CEP é obrigatório')
  },
  storeCount: {},
  userCount: {}
}))

const validateForm = useVuelidate(rules, formState)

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

const closeDialog = () => {
  formState.value = { ...initialFormState }
  validateForm.value.$reset()
  visible.value = false
}

const array = Array.from({ length: 51 }, (_, i) => `${i}`)

interface FileSelectEvent {
  files: File[]
}

const src = ref<string | null | undefined>(null)
function onFileSelect(event: FileSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return

  fileBody.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      src.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
}

function resetOnHide() {
  formState.value = { ...initialFormState }
  validateForm.value.$reset()
}
</script>

<template>
  <div
    class="fixed right-8 bottom-8 !bg-primary-500 text-white w-12 h-12 flex items-center justify-center rounded-full transition-all"
  >
    <Button
      @click="visible = true"
      class="w-12 h-12 !rounded-full p-3 text-white flex items-center justify-center"
      icon="pi pi-plus"
    />

    <Dialog
      v-model:visible="visible"
      modal
      header="Cadastro de Empresa"
      :style="{ width: '90vw', maxWidth: '75rem' }"
      :breakpoints="{ '600px': '90vw', '640px': '90vw' }"
      class="!rounded-lg"
      @hide="resetOnHide"
    >
      <form
        class="flex flex-wrap items-center px-5 py-2 max-h-[85vh] overflow-y-auto"
        @submit="onSubmit"
      >
        <div class="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <FormInputCnpj
            label="CNPJ"
            placeholder="CNPJ"
            v-model="validateForm.cnpj.$model"
            :error-message="validateForm.cnpj?.$errors[0]?.$message?.toString()"
          />

          <FormInputText
            label="Razão Social"
            placeholder="Razão Social"
            v-model="validateForm.businessName.$model"
            :error-message="validateForm?.businessName?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Nome Fantasia"
            placeholder="Nome Fantasia"
            v-model="validateForm.name.$model"
            :error-message="validateForm?.name?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Pessoa Responsável"
            placeholder="Pessoa Responsável"
            v-model="validateForm.responsiblePerson.$model"
            :error-message="validateForm?.responsiblePerson?.$errors[0]?.$message.toString()"
          />

          <FormInputPhone
            label="Telefone"
            placeholder="(   )   -"
            v-model="validateForm.phone.$model"
            :error-message="validateForm?.phone?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Email"
            placeholder="hello@example.com"
            v-model="validateForm.email.$model"
            :error-message="validateForm?.email?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="CEP"
            placeholder="CEP"
            v-model="validateForm.postalCode.$model"
            :error-message="validateForm?.postalCode?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Endereço"
            placeholder="Endereço"
            v-model="validateForm.street.$model"
            :error-message="validateForm?.street?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Nº"
            placeholder="Número"
            v-model="validateForm.number.$model"
            :error-message="validateForm?.number?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Bairro"
            placeholder="Bairro"
            v-model="validateForm.neighborhood.$model"
            :error-message="validateForm?.neighborhood?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Cidade"
            placeholder="Cidade"
            v-model="validateForm.city.$model"
            :error-message="validateForm?.city?.$errors[0]?.$message.toString()"
          />

          <FormInputText
            label="Estado"
            placeholder="Estado"
            v-model="validateForm.state.$model"
            :error-message="validateForm?.state?.$errors[0]?.$message.toString()"
          />

          <div class="flex flex-col gap-2">
            <label for="">Nº de Lojas</label>
            <Select placeholder="" v-model="validateForm.storeCount.$model" :options="array" />
          </div>

          <div class="flex flex-col gap-2">
            <label for="">Nº de Usuários</label>
            <Select placeholder="" v-model="validateForm.userCount.$model" :options="array" />
          </div>

          <div class="flex flex-col min-w-64">
            <FilterMultiselect
              title="Analistas de categoria"
              v-model="formState.user_id"
              :options="supportsWebjasperDataFormated"
              :appendTo="'self'"
              placeholder="Selecione ou digite"
              editable
              class="h-9 mt-2 rounded-lg w-full"
            />
          </div>

          <div class="flex flex-col gap-2">
            <label for="">Logo</label>

            <div
              v-if="!src"
              class="flex items-end justify-end h-10 border-2 dark:border-neutral-600 rounded-full w-full"
            >
              <div class="relative w-full h-full card flex flex-col items-center justify-center">
                <FileUpload
                  unstyled
                  mode="basic"
                  customUpload
                  accept="image/**"
                  @select="onFileSelect"
                  auto
                  class="absolute opacity-0 inset-0 w-full h-full"
                  pt:input:class="hidden"
                />

                <div class="flex gap-2 justify-center items-center w-full h-full">
                  <BxImageAdd class="w-5 h-5 text-neutral-400" />
                  <p class="text-neutral-400">Anexar Nova Imagem</p>
                </div>
              </div>
            </div>

            <img
              v-if="src"
              :src="src"
              alt=""
              class="max-h-full max-w-full object-contain shadow-md rounded-xl mx-auto"
            />
          </div>
        </div>

        <div class="flex justify-end w-full mt-[56px]">
          <Button
            unstyled
            @click="closeDialog"
            class="rounded-full w-52 h-9 bg-transparent border border-gray-300 dark:border-gray-300 px-2 bg-neutral-50 dark:bg-neutral-950 text-gray-900 dark:text-white"
            label="Cancelar"
          />

          <Button
            type="submit"
            label="Cadastrar"
            unstyled
            class="rounded-full w-52 h-10 bg-primary-500 text-neutral-50 dark:text-neutral-950 ml-4"
          />
        </div>
      </form>
    </Dialog>
  </div>
</template>
