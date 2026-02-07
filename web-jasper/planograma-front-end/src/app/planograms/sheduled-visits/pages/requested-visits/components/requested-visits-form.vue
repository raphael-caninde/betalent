<script setup lang="tsx">
import useVuelidate from '@vuelidate/core'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import FormInputPhone from '@/core/components/inputs/form-input-phone.vue'
import FormInputDate from '@/core/components/news/form-input-date.vue'
import FormInputText from '@/core/components/news/form-input-text.vue'
import FormInputTextArea from '@/core/components/news/form-input-text-area.vue'
import ModalComponent from '@/core/components/news/modal-component.vue'
import SelectGeneric from '@/core/components/news/selects/components/select-generic.vue'
import SelectPlanograms from '@/core/components/news/selects/components/select-planograms.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { Validators } from '@/core/model/validators'
import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { RequestedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/requested-visits-hooks'

const { requestVisitsModal } = storeToRefs(useScheduledVisitsStore.RequestedVisits())
const { useScheduleVisit } = RequestedVisitsHooksFactory()
const initialFormState = {
  storeId: 0,
  email: '',
  responsiblePerson: '',
  phone: '',
  completeAddress: '',
  scheduledDatetime: null,
  estimatedExecutionTime: '',
  planogramId: 0,
  observation: ''
}

const formState = ref({
  ...initialFormState
})

const rules = computed(() => ({
  storeId: {
    isValidSelect: Validators.isValidSelect('Loja é obrigatório')
  },
  planogramId: {
    isValidSelect: Validators.isValidSelect('Planograma é obrigatório')
  },
  email: {
    required: Validators.required('Email é obrigatório'),
    email: Validators.email('Digite um email válido')
  },
  responsiblePerson: {
    required: Validators.required('Responsável é obrigatória')
  },
  phone: {
    required: Validators.required('Telefone é obrigatório')
  },
  completeAddress: {
    required: Validators.required('Endereço Completo é obrigatório')
  },
  scheduledDatetime: {
    required: Validators.required('Data e Hora são obrigatórios')
  },
  estimatedExecutionTime: {
    required: Validators.required('Tempo Previsto é obrigatório')
  },
  observation: {}
}))

const validateForm = useVuelidate(rules, formState)

const { mutateAsync: scheduleVisit } = useScheduleVisit()

const onSubmit = async (e: Event) => {
  e.preventDefault()
  try {
    const valid = await validateForm.value.$validate()
    if (!valid) return
    if (!formState.value.storeId || !formState.value.planogramId) return
    await scheduleVisit(formState.value)
    requestVisitsModal.value = false
  } catch (error) {
    console.log(error)
  }
}

function handleHide() {
  formState.value = { ...initialFormState }
  validateForm.value.$reset()
}

const isVisiblePlanogramView = ref(false)

function handleDialogPlanogramView() {
  isVisiblePlanogramView.value = !isVisiblePlanogramView.value
}

const { isTenant } = useVerifyUserGroup()

const estimatedExecutionTimeOptions = [
  { label: '1 Hora', value: '01:00' },
  { label: '2 Horas', value: '02:00' },
  { label: '3 Horas', value: '03:00' },
  { label: '4 Horas', value: '04:00' },
  { label: '5 Horas', value: '05:00' },
  { label: '6 Horas', value: '06:00' }
]

const minDate = ref(new Date())
const newDay = minDate.value.getDate() + 2
minDate.value.setDate(newDay)
</script>

<template>
  <ModalComponent
    v-model:visible="requestVisitsModal"
    :hide="handleHide"
    header="Solicitar Orçamento"
    type="large"
  >
    <form id="request-visit" @submit="onSubmit" class="flex flex-wrap items-center">
      <div class="w-full grid md:grid-cols-2 xl:grid-cols-4 gap-x-8">
        <SelectStores
          v-model="validateForm.storeId.$model"
          :invalid="validateForm.storeId.$error"
          :error-message="validateForm.storeId?.$errors[0]?.$message"
        />

        <FormInputText
          v-model="validateForm.email.$model"
          label="Email Acompanhamento"
          placeholder="hello@example.com"
          :invalid="validateForm.email.$error"
          :error-message="validateForm.email?.$errors[0]?.$message"
        />

        <FormInputText
          v-model="validateForm.responsiblePerson.$model"
          label="Responsável"
          placeholder="Nome do responsável"
          :invalid="validateForm.responsiblePerson.$error"
          :error-message="validateForm.responsiblePerson?.$errors[0]?.$message"
        />

        <FormInputPhone
          label="Telefone"
          placeholder="(99) 99999-9999"
          v-model="validateForm.phone.$model"
          :invalid="validateForm.phone.$error"
          :error-message="validateForm.phone?.$errors[0]?.$message"
        />

        <FormInputText
          label="Endereço Completo"
          placeholder="Ex.: Rua Machado de Assis..."
          v-model="validateForm.completeAddress.$model"
          :invalid="validateForm.completeAddress.$error"
          :error-message="validateForm.completeAddress?.$errors[0]?.$message"
        />

        <FormInputDate
          label="Data e Hora do Agendamento"
          placeholder="Selecione a data e hora"
          v-model="validateForm.scheduledDatetime.$model"
          :invalid="validateForm.scheduledDatetime.$error"
          :error-message="validateForm.scheduledDatetime?.$errors[0]?.$message"
          :min-date="minDate"
        />

        <SelectGeneric
          title="Tempo Previsto para Execução"
          placeholder="Selecione o tempo previsto de execução"
          v-model="validateForm.estimatedExecutionTime.$model"
          :invalid="validateForm.estimatedExecutionTime.$error"
          :options="estimatedExecutionTimeOptions"
          :error-message="validateForm.estimatedExecutionTime?.$errors[0]?.$message"
        />

        <SelectPlanograms
          v-model="validateForm.planogramId.$model"
          :store-ids="validateForm.storeId.$model"
          :disabled="!validateForm.storeId.$model"
          :error-message="validateForm.planogramId?.$errors[0]?.$message"
        />
      </div>
      <div class="flex flex-col w-full lg:flex-row lg:gap-8 lg:items-center">
        <FormInputTextArea
          label="Observações"
          placeholder="Deixe uma observação"
          :rows="5"
          v-model="validateForm.observation.$model"
        />

        <Button
          @click="handleDialogPlanogramView"
          label="Vizualizar Planograma"
          rounded
          severity="contrast"
          class="!h-12 w-full lg:max-w-[300px]"
        />
      </div>
    </form>

    <template #footer>
      <Button
        label="Cancelar"
        rounded
        severity="secondary"
        @click="requestVisitsModal = false"
        class="w-full lg:max-w-[240px] !h-12"
      />

      <Button
        label="  Solicitar Orçamento"
        rounded
        form="request-visit"
        type="submit"
        class="w-full !h-12 lg:max-w-[240px]"
      />
    </template>
  </ModalComponent>
  <Dialog
    modal
    unstyled
    v-model:visible="isVisiblePlanogramView"
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    class="bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-black rounded-xl overflow-hidden p-5 h-fit flex flex-col"
  >
    <div class="flex flex-row justify-between">
      <p class="text-base dark:text-neutral-50 xl:pb-10 pb-5">VISUALIZAR PLANOGRAMA</p>
      <button>
        <i @click="handleDialogPlanogramView" class="pi pi-times dark:text-neutral-200"></i>
      </button></div
  ></Dialog>

  <Button
    @click="requestVisitsModal = true"
    v-if="isTenant"
    icon="pi pi-plus"
    class="!fixed bottom-8 right-8 !rounded-full !h-12 !w-12 z-50"
  />
</template>
