<script setup lang="ts">
import useVuelidate from '@vuelidate/core'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'

import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { Validators } from '@/core/model/validators'

import { useCreateSocialLink } from '../../../model/hooks/use-create-social-link'
import { useDeleteSocialLink } from '../../../model/hooks/use-delete-social-links'
import { useGetSocialLink } from '../../../model/hooks/use-social-link'
import type { SocialLink } from '../../../model/models/social-links'
import SocialLinkModal from './social-link-modal.vue'

const { sort } = useTableSettings()

const params = computed(() => {
  return {
    ...sort
  }
})

const { data: links, isFetching } = useGetSocialLink(params)
const { mutate: createSocialLink } = useCreateSocialLink()
const { mutate: deleteSocialLink } = useDeleteSocialLink()

const confirm = useConfirm()

const linkToEdit = ref<SocialLink | null>(null)

const isEditModalOpen = ref(false)

const openEditModal = () => {
  isEditModalOpen.value = true
}

const formState = ref({
  link: '',
  type: ''
})

const rules = computed(() => ({
  link: {
    required: Validators.required('Link é obrigatório.')
  },
  type: {
    required: Validators.required('Tipo é obrigatório.')
  }
}))

const validateForm = useVuelidate(rules, formState)

const linkTypes = ref([
  { label: 'Site', value: 'site' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Outros', value: 'outros' },
  { label: 'Tiktok', value: 'tiktok' },
  { label: 'Linkedin', value: 'linkedin' }
])

const onSubmit = async (e: Event) => {
  e.preventDefault()
  // Adicionar validação
  createSocialLink(formState.value)
  formState.value = {
    link: '',
    type: ''
  }
}

const handleDelete = () => {
  confirm.require({
    message: `Deseja realmente excluir este link?`,
    header: 'Deseja excluir este link?',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (linkToEdit?.value) {
        deleteSocialLink(Number(linkToEdit?.value.id))
      }
      confirm.close()
    },
    rejectProps: {
      label: 'Cancelar ',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    }
  })
}

const menuItems = ref([
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      openEditModal()
    }
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      handleDelete()
    }
  }
])

const menu = ref()

const toggleMenu = (event: Event, socialLink: SocialLink) => {
  linkToEdit.value = socialLink
  if (menu.value) {
    menu.value.toggle(event)
  }
}
</script>

<template>
  <div class="bg-white dark:bg-neutral-950 p-6 rounded-xl shadow-md">
    <h2 class="text-lg font-semibold mb-5 !text-neutral-600 dark:text-white">Links</h2>

    <form @submit="onSubmit">
      <div class="flex flex-col justify-start md:justify-between md:flex-row gap-5">
        <InputText
          v-model="validateForm.link.$model"
          :invalid="validateForm.link.$error"
          placeholder="hello@example.com"
          class="w-full h-12 border border-neutral-300 dark:border-neutral-950 rounded-xl px-4"
        />
        <Select
          v-model="validateForm.type.$model"
          :invalid="validateForm.type.$error"
          :options="linkTypes"
          optionValue="value"
          optionLabel="label"
          placeholder="Tipo de Link"
          :editable="true"
          class="w-[40%] h-12 border !text-neutral-950 border-neutral-300 dark:border-neutral-950 !rounded-1xl px-2 pt-1"
        />
        <Button
          label="Adicionar"
          unstyled
          type="submit"
          class="font-medium rounded-full min-w-[220px] h-11 gap-7 dark:!bg-neutral-700 !border-none dark:text-neutral-400 bg-slate-200"
        />
      </div>
    </form>
    <div class="overflow-auto max-h-[300px] mt-5">
      <DataTable
        :value="links?.data"
        :loading="isFetching"
        sortMode="single"
        size="large"
        scrollHeight="600px"
        scrollable
        class="mt-5"
      >
        <Column
          body-class="!text-neutral-500 text-sm"
          field="link"
          header="Link"
          class="sort-filter-link"
          sortable
          :sort-field="() => customSort('link', 'sort-filter-link', sort)"
        >
          <template #body="slotProps">
            <a
              :href="slotProps.data.link"
              target="_blank"
              class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 text-sm underline"
            >
              {{ slotProps.data.link }}
            </a>
          </template>
        </Column>
        <Column
          body-class="!text-neutral-500 text-sm"
          field="type"
          header="Tipo"
          class="sort-filter-type"
          sortable
          :sort-field="() => customSort('type', 'sort-filter-type', sort)"
        />
        <Column body-class="!text-neutral-500 text-sm">
          <template #body="slotProps">
            <div class="flex justify-between items-center gap-2">
              <Button
                icon="pi pi-ellipsis-v"
                class="p-button-text p-button-rounded"
                @click="toggleMenu($event, slotProps.data)"
                aria-haspopup="true"
                aria-controls="options_menu"
              />

              <Menu
                id="options_menu"
                ref="menu"
                :model="menuItems"
                :popup="true"
                class="w-[200px]"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <ConfirmDialog
      pt:content:class=""
      pt:icon:class="!text-danger-500 !text-2xl"
      pt:title:class="!text-base "
      pt:footer:class="flex flex-1 !items-end !gap-4"
      class="!rounded-xl w-[30rem] h-60"
    />
    <SocialLinkModal
      v-model:socialLink="linkToEdit"
      v-model:isVisibleUpdateSocialLink="isEditModalOpen"
    />
  </div>
</template>
