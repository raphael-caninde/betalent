<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { updateCompanySchema } from '@/utils/schemas/company-schema'
import { toast } from 'vue-sonner'
import { watch } from 'vue'
import type { Company } from '~/types/company'

const { updateCompany } = useCompanyApi()

const props = defineProps<{
  open: boolean
  company: Company | null
  readonly?: boolean
}>()

const emit = defineEmits(['update:open', 'company-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateCompanySchema as any),
})

watch(
  () => props.company,
  (company) => {
    if (company) {
      const cleaned = {
        ...company,
        cnpj: company.cnpj ?? undefined,
        phone: company.phone ?? undefined,
        email: company.email ?? undefined,
        description: company.description ?? undefined,
      }

      form.setValues(cleaned)
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.company) return

  try {
    await updateCompany(props.company.id, values)
    toast.success('Empresa atualizada com sucesso!')
    emit('update:open', false)
    emit('company-updated')
  } catch {
    toast.error('Erro ao atualizar Empresa.')
  }
})

const isReadonly = computed(() => props.readonly === true)

const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))

const dialogDescription = computed(() =>
  isReadonly.value ? 'Veja os dados da Empresa.' : 'Atualize os dados da Empresa.',
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription class="text-base">{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-company-form" class="space-y-2" @submit.prevent="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="Inova corp S.A."
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="cnpj">
          <UiFormItem>
            <UiFormLabel>CNPJ</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="00.000.000/0001-00"
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="phone">
          <UiFormItem>
            <UiFormLabel>Telefone</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="(00) 00000-0000"
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="email">
          <UiFormItem>
            <UiFormLabel>Email</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="email"
                placeholder="inova.corp@inova.com.br"
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="description">
          <UiFormItem>
            <UiFormLabel>Descrição</UiFormLabel>
            <UiFormControl>
              <UiInput
                placeholder="Descreva sua empresa..."
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter v-if="!props.readonly" class="flex items-end">
        <UiButton form="update-company-form" type="submit">Salvar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
