<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import Button from 'primevue/button'
import { ref, watch } from 'vue'

import FilterSelect from '@/core/components/filters/filter-select.vue'
import CategoryOptions from '@/core/components/news/category-options.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'
import { useStockoutEmailStore } from '@/core/stores/stockout-email.store'

import { EmailSettingHooksFactory } from '../../../infra/hooks/email-settings-hooks'
import { type CreateEmailSettingsFormData } from '../../../infra/models/email-settings-models'

const { createSettingEmailModal, selectEmailSetting } = storeToRefs(useStockoutEmailStore())

const { useCreate } = EmailSettingHooksFactory()

const { mutateAsync: createSettingEmail } = useCreate()

const formData = ref<CreateEmailSettingsFormData>({
  weekDays: undefined,
  time: undefined,
  categories: undefined
})

const weekDays = [
  { label: 'Segunda-feira', value: 'Monday' },
  { label: 'Terça-feira', value: 'Tuesday' },
  { label: 'Quarta-feira', value: 'Wednesday' },
  { label: 'Quinta-feira', value: 'Thursday' },
  { label: 'Sexta-feira', value: 'Friday' },
  { label: 'Sábado', value: 'Saturday' },
  { label: 'Domingo', value: 'Sunday' }
]

async function handleCreateSettingEmail() {
  if (!formData.value?.weekDays || !formData.value?.time || !formData.value?.categories) return

  const hour = formData.value.time.toTimeString().split(' ')[0]

  await createSettingEmail({
    category: formData.value.categories as string[],
    day_of_week: formData.value.weekDays,
    run_time: hour
  })

  createSettingEmailModal.value = false
}

watch(
  selectEmailSetting,
  () => {
    if (!selectEmailSetting.value) return
    const { category, dayOfWeek, runTime } = selectEmailSetting.value

    formData.value = {
      categories: category,
      weekDays: dayOfWeek,
      time: runTime as any
    }
  },
  { deep: true }
)

function handleResetData() {
  formData.value = {
    weekDays: undefined,
    time: undefined,
    categories: undefined
  }
}

function handleOpenModal() {
  selectEmailSetting.value = undefined
  handleResetData()
  createSettingEmailModal.value = true
}
</script>

<template>
  <ModalComponent
    v-model:visible="createSettingEmailModal"
    :header="selectEmailSetting ? 'EDITAR CONFIGURAÇÃO DE E-MAILS' : 'CONFIGURAÇÃO DE E-MAILS'"
    :hide="handleResetData"
  >
    <form class="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:grid-cols-3">
      <FilterSelect
        title="Dia da Semana"
        placeholder="Selecione os dias da semana"
        :options="weekDays"
        v-model="formData.weekDays"
      />

      <div class="flex flex-col mb-8 w-full store min-w-0">
        <label for="hour" class="font-medium mb-2 teste">Horário</label>

        <DatePicker
          v-model="formData.time"
          time-only
          fluid
          class="h-12"
          hour-format="24"
          date-format="HH:mm"
          locale="pt-BR"
          placeholder="Selecione o horário"
        />
      </div>

      <CategoryOptions v-model="formData.categories" :is-multiselect="!selectEmailSetting" />
    </form>

    <template v-slot:footer>
      <div class="w-full flex gap-4 lg:justify-end lg:gap-8">
        <Button
          @click="createSettingEmailModal = false"
          label="Cancelar"
          outlined
          severity="contrast"
          rounded
          fluid
          class="!h-12 !w-full lg:max-w-[280px]"
        />

        <Button
          @click="handleCreateSettingEmail"
          type="submit"
          label="Salvar"
          rounded
          class="!h-12 !w-full lg:max-w-[280px]"
        />
      </div>
    </template>
  </ModalComponent>
  <Button
    @click="handleOpenModal"
    icon="pi pi-plus"
    rounded
    class="!fixed flex justify-center items-center !bottom-8 !right-8 border-[1px] !h-14 !w-14 text-neutral-50 dark:text-neutral-950"
  />
</template>
