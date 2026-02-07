<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { createCompanySchema } from '@/utils/schemas/company-schema'
import { toast } from 'vue-sonner'

const { createCompany } = useCompanyApi()

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits(['update:open', 'company-added'])

const form = useForm({
  validationSchema: toTypedSchema(createCompanySchema as any),
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createCompany(values)
    toast.success('Empresa adicionada com sucesso!')
    form.resetForm()

    emit('update:open', false)
    emit('company-added')
  } catch (error) {
    toast.error(`Erro ao adicionar empresa: ${error}`)
  }
})
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogTrigger>
      <UiButton variant="default">Adicionar Empresa</UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="my-2" @open-auto-focus.prevent>
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">Cadastro de Empresas</UiDialogTitle>
        <UiDialogDescription class="text-base">Insira os dados para cadastro.</UiDialogDescription>
      </UiDialogHeader>

      <form id="create-company-form" class="my-2 space-y-2" @submit.prevent="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="Inova corp S.A." v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="cnpj">
          <UiFormItem>
            <UiFormLabel>CNPJ</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="00.000.000/0001-00" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="phone">
          <UiFormItem>
            <UiFormLabel>Telefone</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="(00) 00000-0000" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="email">
          <UiFormItem>
            <UiFormLabel>Email</UiFormLabel>
            <UiFormControl>
              <UiInput type="email" placeholder="inova.corp@inova.com.br" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="description">
          <UiFormItem>
            <UiFormLabel>Descrição</UiFormLabel>
            <UiFormControl>
              <UiInput placeholder="Descreva sua empresa..." v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter class="flex items-end">
        <UiButton form="create-company-form" type="submit">Adicionar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
