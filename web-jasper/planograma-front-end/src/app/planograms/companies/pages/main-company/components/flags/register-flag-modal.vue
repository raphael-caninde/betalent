<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { FlagsHooks } from '@/app/planograms/companies/model/hooks/flags-hooks'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'

import type { CompanyFlag } from '../../../../model/models/flag'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const flag = defineModel<CompanyFlag | null>('flag')
const isVisibleRegisterFlag = defineModel<boolean>('isVisibleRegisterFlag')
const router = useRouter()
const { companyId } = router.currentRoute.value.params

const formState = ref({
  flagName: flag?.value?.name || '',
  flagImage: flag?.value?.image
})

const rules = computed(() => ({
  flagName: {
    required: Validators.required('Nome da bandeira é obrigatório.')
  },
  flagImage: {
    required: Validators.required('Logo da bandeira é obrigatório')
  }
}))

const validateForm = useVuelidate(rules, formState)

const { mutate: createFlagTenant } = FlagsHooks.tenant.useCreate()
const { mutate: createFlagWebJasper } = FlagsHooks.webjasper.useCreate()

const { mutate: updateFlagTenant } = FlagsHooks.tenant.useUpdate()
const { mutate: updateFlagWebJasper } = FlagsHooks.webjasper.useUpdate()

const { mutate: updateImageTenant } = FlagsHooks.tenant.useUpdateImage()
const { mutate: updateImageWebJasper } = FlagsHooks.webjasper.useUpdateImage()

const imageFile = ref<File | null>(null)

const closeModal = () => {
  isVisibleRegisterFlag.value = false
  formState.value = {
    flagName: flag?.value?.name || '',
    flagImage: flag?.value?.image
  }
  validateForm.value.$reset()
}

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateForm.value.$validate()
  if (!valid) return

  if (flag?.value) {
    if (isTenant.value) {
      updateFlagTenant({ id: flag.value.id, name: formState.value.flagName })

      if (imageFile.value instanceof File) {
        updateImageTenant({ id: flag.value.id, image: imageFile.value })
      }
    } else if (isWebjasper.value) {
      updateFlagWebJasper({
        companyId: Number(companyId),
        flagData: { id: flag.value.id, name: formState.value.flagName }
      })

      if (imageFile.value instanceof File) {
        updateImageWebJasper({
          companyId: Number(companyId),
          flagData: { id: flag.value.id, image: imageFile.value }
        })
      }
    }
  } else if (imageFile.value instanceof File) {
    if (isTenant.value) {
      createFlagTenant({ name: formState.value.flagName, image: imageFile.value })
    } else if (isWebjasper.value) {
      createFlagWebJasper({
        companyId: Number(companyId),
        flagData: { name: formState.value.flagName, image: imageFile.value }
      })
    }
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
      formState.value.flagImage = e.target.result as string
    }
  }
  reader.readAsDataURL(file)
}

watch(
  flag,
  (newFlag) => {
    if (newFlag) {
      formState.value = {
        flagName: newFlag.name,
        flagImage: newFlag.image || ''
      }
    } else {
      formState.value = {
        flagName: '',
        flagImage: ''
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
    v-model:visible="isVisibleRegisterFlag"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="max-md:h-screen md:max-h-screen w-full max-w-6xl bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black md:rounded-xl flex flex-col"
  >
    <div
      class="max-md:h-24 flex flex-row w-full justify-between items-center p-5 max-md:border-b-[1px] border-neutral-100 dark:border-neutral-900"
    >
      <p
        class="mx-auto text-2xl font-bold text-neutral-600 dark:text-neutral-400 max-md:text-xl max-md:font-bold"
      >
        {{ flag ? 'EDITAR BANDEIRA' : 'CADASTRAR BANDEIRA' }}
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
      <div class="w-full grid md:grid-cols-2 gap-8 mb-8">
        <div class="flex flex-col min-w-64">
          <label for="flagName" class="dark:text-neutral-50 text-nowrap">Nome da Bandeira</label>
          <InputText
            fluid
            id="flagName"
            type="text"
            placeholder="Nome da Bandeira"
            class="h-9 mt-2 !rounded-lg"
            v-model="validateForm.flagName.$model"
            :invalid="validateForm.flagName.$error"
          />
          <span v-if="validateForm.flagName.$error" class="text-danger-400 text-sm pt-1">
            {{ validateForm.flagName.$errors[0].$message }}
          </span>
        </div>

        <div class="flex flex-start flex-col min-w-64">
          <label for="flagImage" class="dark:text-neutral-50 text-nowrap">Logo da Bandeira</label>
          <div class="flex flex-col items-center gap-4">
            <div
              class="relative w-full h-full card flex flex-col items-center justify-start mt-2 bg-red-"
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
            <div class="w-[100px] h-[100px]" v-if="formState.flagImage">
              <img :src="formState.flagImage" class="w-full h-full object-contain" alt="" />
            </div>
          </div>
        </div>
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md:justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          severity="contrast"
          @click="closeModal"
          label="Cancelar"
          class="h-12 md:h-9 w-full md:w-48"
          rounded
        />

        <Button
          type="submit"
          class="w-full md:w-48 h-12 md:h-9 md:text-nowrap"
          rounded
          :label="flag ? 'Salvar' : 'Cadastrar'"
        />
      </div>
    </form>
  </Dialog>
</template>
