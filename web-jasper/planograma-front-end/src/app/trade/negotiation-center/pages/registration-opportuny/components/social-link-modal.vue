<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import { computed, ref, watch } from 'vue'

import { Validators } from '@/core/model/validators'

import { useUpdateSocialLink } from '../../../model/hooks/use-update-social-link'
import type { SocialLink } from '../../../model/models/social-links'

const socialLink = defineModel<SocialLink | null>('socialLink')
const isVisibleUpdateSocialLink = defineModel<boolean>('isVisibleUpdateSocialLink')

const linkTypes = ref([
  { label: 'Site', value: 'site' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Outros', value: 'outros' },
  { label: 'Tiktok', value: 'tiktok' },
  { label: 'Linkedin', value: 'linkedin' }
])

const updateFormState = ref({
  link: socialLink?.value?.link || '',
  type: socialLink?.value?.type || ''
})

const updateRules = computed(() => ({
  link: {
    required: Validators.required('Link é obrigatório.')
  },
  type: {
    required: Validators.required('Tipo é obrigatório.')
  }
}))

const validateUpdateForm = useVuelidate(updateRules, updateFormState)

const { mutate: updateSocialLink } = useUpdateSocialLink()

const closeModal = () => {
  isVisibleUpdateSocialLink.value = false
  updateFormState.value = {
    link: '',
    type: ''
  }
  validateUpdateForm.value.$reset()
}

const onSubmit = async (e: Event) => {
  e.preventDefault()

  const valid = await validateUpdateForm.value.$validate()
  if (!valid) return

  if (socialLink?.value) {
    const data = {
      link: updateFormState.value.link,
      type: updateFormState.value.type
    }
    updateSocialLink({ id: Number(socialLink.value.id), socialLinkData: data })
  }

  closeModal()
}

watch(
  socialLink,
  (newSocialLink) => {
    if (newSocialLink) {
      updateFormState.value = {
        link: newSocialLink?.link,
        type: newSocialLink?.type
      }
    } else {
      updateFormState.value = {
        link: '',
        type: ''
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
    v-model:visible="isVisibleUpdateSocialLink"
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
        EDITAR LINK
      </p>
      <Button unstyled icon="pi pi-times" @click="closeModal" class="mr-5 dark:text-neutral-50" />
    </div>
    <form
      @submit="onSubmit"
      class="flex flex-wrap items-center p-5 max-md:mb-0 overflow-y-auto"
      style="max-height: calc(100vh - 12rem)"
    >
      <div class="flex w-full flex-col md:flex-row gap-8 mb-8">
        <InputText
          v-model="validateUpdateForm.link.$model"
          :invalid="validateUpdateForm.link.$error"
          placeholder="hello@example.com"
          class="w-full h-12 border border-neutral-300 dark:border-neutral-950 rounded-xl px-4"
        />
        <Select
          v-model="validateUpdateForm.type.$model"
          :invalid="validateUpdateForm.type.$error"
          :options="linkTypes"
          optionValue="value"
          optionLabel="label"
          placeholder="Tipo de Link"
          :editable="true"
          class="w-full md:w-[60%] h-12 border !text-neutral-950 border-neutral-300 dark:border-neutral-950 !rounded-1xl px-2 pt-1"
        />
      </div>

      <div
        class="fixed md:static flex-row h-28 bottom-0 bg-neutral-50 dark:bg-neutral-950 z-10 inset-x-0 px-5 md:p-0 md:m-0 flex md:w-full md:h-auto items-center md:justify-end gap-8 sm:col-span-2 xl:col-start-3"
      >
        <Button
          unstyled
          severity="secondary"
          @click="closeModal"
          label="Cancelar"
          class="rounded-full w-full md:w-48 h-12 md:h-9 dark:text-neutral-300 dark:!bg-neutral-950 border dark:!border-neutral-600 border-neutral-700"
        />
        <Button
          unstyled
          type="submit"
          class="rounded-full w-full md:w-48 h-12 md:h-9 bg-neutral-300 text-neutral-500 dark:bg-neutral-800 dark:!text-neutral-600 hover:bg-neutral-900 md:text-nowrap"
        >
          Salvar
        </Button>
      </div>
    </form>
  </Dialog>
</template>
