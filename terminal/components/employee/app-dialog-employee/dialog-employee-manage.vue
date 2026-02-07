<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { watch } from 'vue'

import type { Employee } from '~/types/employee'
import { extractErrorMessage } from '~/composables/utils/user-error'
import { useEmployeesApi } from '~/composables/api/use-employees-api'
import { updateEmployeSchema } from '~/utils/schemas/employee-schema'
import { useCompanyApi } from '~/composables/api/use-company-api'
import type { ErrorResponse } from '~/types/error-type'

const { updateEmployee } = useEmployeesApi()
const companyApi = useCompanyApi()
const { data: companies } = companyApi.getCompanies()

const props = defineProps<{
  open: boolean
  employee: Employee | null
  readonly?: boolean
}>()

const emit = defineEmits(['update:open', 'employee-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateEmployeSchema as any),
})

watch(
  () => props.employee,

  (employee) => {
    if (employee) {
      const cleaned = {
        ...employee,
        companyId: employee.companyId ?? undefined,
      }

      form.setValues(cleaned)
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.employee) return
  try {
    await updateEmployee(props.employee.id, values)
    toast.success('Funcionário atualizado com sucesso!')

    emit('update:open', false)
    emit('employee-updated')
  } catch (error) {
    const err = error as ErrorResponse
    const msg = err.data.message ?? err.data.statusMessage ?? err.statusMessage ?? 'Erro desconhecido.'
    toast.error(`${msg}`)
  }
})

const isReadonly = computed(() => props.readonly === true)

const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))

const dialogDescription = computed(() =>
  isReadonly.value ? 'Veja os dados do Funcionário.' : 'Atualize os dados do Funcionário.',
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription class="text-base">{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-employee-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField, value }" name="companyId">
          <UiFormItem>
            <UiFormLabel>Empresa</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" :value="value">
                <UiSelectTrigger class="w-full">
                  <UiSelectValue placeholder="Selecione uma empresa" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem v-for="company in companies || []" :key="company.id" :value="company.id">
                    {{ company.name }}
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="email">
          <UiFormItem>
            <UiFormLabel>Email</UiFormLabel>
            <UiFormControl>
              <UiInput type="email" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="registration">
          <UiFormItem>
            <UiFormLabel>Matrícula</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="jobTitle">
          <UiFormItem>
            <UiFormLabel>Cargo</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter v-if="!props.readonly" class="flex items-end">
        <UiButton form="update-employee-form" type="submit"> Salvar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
