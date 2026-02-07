<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { computed, ref, watch } from 'vue'

import { Validators } from '@/core/model/validators'

import { useCreateOpportunity } from '../../../model/hooks/use-create-opportunity'
import { useGetOpportunities } from '../../../model/hooks/use-get-opportunities'
import { useUpdateOpportunityImage } from '../../../model/hooks/use-update-image-opportunity'
import { useUpdateOpportunity } from '../../../model/hooks/use-update-opportunity'
import type { Opportunity } from '../../../model/models/opportuny'

const opportunity = defineModel<Opportunity | null>('opportunity')
const isVisibleRegisterOpportunity = defineModel<boolean>('isVisibleRegisterOpportunity')

const params = computed(() => {
  return {
    paginate: false
  }
})

const { data: opportunities } = useGetOpportunities(params)

const types = [
  { value: 'physical', label: 'Físico' },
  { value: 'digital', label: 'Digital' }
]

const mapOpportunityType = (type: string): string => {
  const typeMap: Record<string, string> = {
    physical: 'Físico',
    digital: 'Digital'
  }
  return typeMap[type] || type
}

const formState = ref({
  name: opportunity?.value?.name || '',
  image: opportunity?.value?.image,
  value: opportunity?.value?.value,
  type: opportunity?.value?.type || '',
  key: opportunity?.value?.key || ''
})

const keyExistsValidator = (value: string) => {
  if (!keyInputTouched.value || !value || !formState.value.type) return true

  return !opportunities.value?.data.some(
    (opp) =>
      opp.key.toLowerCase() === value.toLowerCase() &&
      opp.type === mapOpportunityType(formState.value.type) &&
      (!opportunity?.value?.id || opp.id !== opportunity.value.id)
  )
}

const typeValidator = (value: string) => {
  if (!typeInputTouched.value || !formState.value.key) return true

  return !opportunities.value?.data.some(
    (opp) =>
      opp.key.toLowerCase() === formState.value.key.toLowerCase() &&
      opp.type === mapOpportunityType(value) &&
      (!opportunity?.value?.id || opp.id !== opportunity.value.id)
  )
}

const rules = computed(() => ({
  name: {
    required: Validators.required('Nome da oportunidade é obrigatório.')
  },
  value: {
    required: Validators.required('Valor da oportunidade é obrigatório.')
  },
  key: {
    required: Validators.required('Chave da oportunidade é obrigatório.'),
    unique: {
      $validator: keyExistsValidator,
      $message: 'Esta chave já está em uso.'
    }
  },
  type: {
    required: Validators.required('Tipo da oportunidade é obrigatório.'),
    unique: {
      $validator: typeValidator,
      $message: 'Este tipo já está em uso.'
    }
  }
}))

const validateForm = useVuelidate(rules, formState)

const keyInputTouched = ref(false)
const typeInputTouched = ref(false)

const onKeyInputBlur = () => {
  keyInputTouched.value = true
}

const onTypeInputBlur = () => {
  typeInputTouched.value = true
}

const { mutate: createOpportunity } = useCreateOpportunity()
const { mutate: updateOpportunity } = useUpdateOpportunity()
const { mutateImage: updateImage } = useUpdateOpportunityImage()

const imageFile = ref<File | null>(null)

const closeModal = () => {
  isVisibleRegisterOpportunity.value = false
  formState.value = {
    name: opportunity?.value?.name || '',
    image: opportunity?.value?.image,
    value: opportunity?.value?.value,
    type: opportunity?.value?.type || '',
    key: opportunity?.value?.key || ''
  }
  maskedValue.value = ''
  validateForm.value.$reset()
}

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return

  if (opportunity?.value) {
    updateOpportunity({
      id: Number(opportunity.value.id),
      opportunityData: {
        name: formState.value.name,
        key: formState.value.key,
        value: Number(formState.value.value),
        type: formState.value.type
      }
    })

    if (imageFile.value instanceof File) {
      updateImage({ id: Number(opportunity.value.id), image: imageFile.value })
    }
  } else {
    const opportunityPayload = {
      name: formState.value.name,
      key: formState.value.key,
      value: Number(formState.value.value),
      type: formState.value.type,
      image: imageFile.value instanceof File ? imageFile.value : undefined
    }

    createOpportunity(opportunityPayload)
  }

  closeModal()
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

watch(
  opportunity,
  (newOpportunity) => {
    if (newOpportunity) {
      formState.value = {
        name: newOpportunity?.name,
        image: newOpportunity?.image,
        value: newOpportunity?.value,
        type: newOpportunity?.type === 'Físico' ? 'physical' : 'digital',
        key: newOpportunity?.key || ''
      }
    } else {
      formState.value = {
        name: '',
        image: '',
        value: undefined,
        type: '',
        key: ''
      }
    }
  },
  { immediate: true }
)

const maskedValue = ref('')

watch(
  () => formState.value.name,
  (newName) => {
    if (!opportunity?.value && newName) {
      const words = newName.split(' ')
      const initials = words.map((word) => word[0])
      const key = initials.join('')
      formState.value.key = key
    }
  }
)

const originalFormState = ref({ ...formState.value })
const formChanged = computed(() => {
  return (
    JSON.stringify(formState.value) !== JSON.stringify(originalFormState.value) || !!imageFile.value
  )
})
const canSubmit = computed(() => !validateForm.value.$invalid && formChanged.value)
</script>

<template>
  <Dialog
    modal
    @hide="closeModal"
    unstyled
    v-model:visible="isVisibleRegisterOpportunity"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="max-md:h-screen md:max-h-screen w-full max-w-6xl bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row w-full pt-8 pb-11 justify-between items-center max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="text-2xl mx-auto font-bold max-md:text-neutral-600 max-md:dark:text-neutral-300 dark:text-neutral-50 max-md:text-xl max-md:font-bold"
      >
        {{ opportunity ? 'EDITAR OPORTUNIDADE' : 'CADASTRAR NOVA OPORTUNIDADE' }}
      </p>
      <Button unstyled icon="pi pi-times" @click="closeModal" class="mr-5 dark:text-neutral-50" />
    </div>

    <div class="flex items-center gap-2 pl-8 mt-10 md:mt-0" v-if="!opportunity">
      <i class="pi pi-exclamation-circle text-red-500 !text-lg" />
      <p class="text-sm text-neutral-600 dark:text-neutral-500">
        Crie oportunidades baseando-se nos pontos de negociação que serão oferecidos pela empresa.
      </p>
    </div>

    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center px-8 pt-11 pb-8 max-md:mb-0 overflow-y-auto"
      style="max-height: calc(100vh - 12rem)"
    >
      <div class="w-full grid md:grid-cols-3 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="name" class="dark:text-neutral-50 text-nowrap">Nomenclatura</label>
          <InputText
            fluid
            id="name"
            type="text"
            placeholder="Ponto de Gondola"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.name.$model"
            :invalid="validateForm.name.$error"
          />
          <span v-if="validateForm.name.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.name.$errors[0].$message }}
          </span>
        </div>
        <div class="flex flex-col min-w-64 relative">
          <label for="key" class="dark:text-neutral-50 text-nowrap mb-2">Chave</label>

          <div class="relative w-full">
            <InputText
              id="key"
              type="text"
              placeholder="Chave"
              v-model="validateForm.key.$model"
              :invalid="validateForm.key.$error"
              class="h-9 pr-10 !rounded-lg w-full overflow-hidden text-ellipsis whitespace-nowrap"
              style="text-overflow: ellipsis"
              @blur="onKeyInputBlur"
            />
            <p
              class="mx-auto text-neutral-500 dark:text-neutral-400 flex items-center text-xs gap-1 mt-1"
            >
              <i class="pi pi-exclamation-circle" />A chave será gerada automaticamente !
            </p>
          </div>

          <span v-if="validateForm.key.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.key.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="value" class="dark:text-neutral-50 text-nowrap">Valor de Negociação</label>
          <InputNumber
            fluid
            id="value"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.value.$model"
            :invalid="validateForm.value.$error"
            mode="currency"
            currency="BRL"
            locale="pt-BR"
            placeholder="R$"
          />
          <span v-if="validateForm.value.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.value.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-col min-w-64">
          <label for="type" class="dark:text-neutral-50 text-nowrap">Tipo de ponto</label>
          <Select
            fluid
            id="type"
            :options="types"
            optionValue="value"
            optionLabel="label"
            placeholder="Selecione o tipo de ponto"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.type.$model"
            :invalid="validateForm.type.$error"
            @blur="onTypeInputBlur"
          />
          <span v-if="validateForm.type.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.type.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-start flex-col min-w-64 gap-1">
          <label for="image" class="dark:text-neutral-50 text-nowrap mt-1">Anexar Imagem</label>
          <FileUpload
            ref="fileUpload"
            auto
            customUpload
            mode="basic"
            accept="image/*"
            choose-icon="pi pi-file-arrow-up"
            choose-label="Anexar Nova Imagem"
            class="!rounded-full w-full !px-8 !py-2 xl:w-fit !border-neutral-500 !flex-grow !text-neutral-500 !bg-transparent"
            @select="(e) => handleImageUpload(e)"
          />
        </div>
        <img
          v-if="opportunity?.image"
          :src="formState.image"
          class="w-20 h-20 object-contain rounded-[4px] mt-2"
          alt="Logo"
        />
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md:justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          unstyled
          severity="secondary"
          @click="closeModal"
          class="rounded-full w-full md:w-48 h-12 md:h-9 text-neutral-700 border border-neutral-600 dark:bg-neutral-950 dark:border dark:border-neutral-700 dark:hover:bg-neutral-800 hover:bg-neutral-300"
          label="Cancelar"
        />
        <Button
          unstyled
          type="submit"
          :disabled="!canSubmit"
          :class="[
            'rounded-full w-full md:w-48 h-12 md:h-9 text-neutral-600',
            canSubmit
              ? 'bg-primary-500 dark:bg-neutral-800 text-neutral-100 dark:text-neutral-600'
              : 'bg-neutral-400 dark:bg-neutral-800 cursor-not-allowed'
          ]"
        >
          {{ opportunity ? 'Salvar' : 'Cadastrar' }}
        </Button>
      </div>
    </form>
  </Dialog>
</template>
