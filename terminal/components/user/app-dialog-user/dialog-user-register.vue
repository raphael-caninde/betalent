<script setup lang="ts">
import { useForm } from 'vee-validate'

import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { useUserApi } from '~/composables/api/use-user-api'
import { useRoleApi } from '~/composables/api/use-role-api'
import { useCompanyApi } from '~/composables/api/use-company-api'
import { extractErrorMessage } from '~/composables/utils/user-error'
import { createEmployeeSchema } from '~/utils/schemas/employee-schema'
import type { ErrorResponse } from '~/types/error-type'

const { createUser } = useUserApi()
const roleApi = useRoleApi()
const companyApi = useCompanyApi()
const { data: roles } = roleApi.getRoles()
const { data: companies } = companyApi.getCompanies()

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits(['update:open', 'user-added'])

const form = useForm({
  validationSchema: toTypedSchema(createEmployeeSchema as any),
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createUser(values)
    toast.success('Usuário adicionado com sucesso!')
    form.resetForm()
    emit('update:open', false)
    emit('user-added')
  } catch (error) {
    const err = error as ErrorResponse
    const msg = err.data.message ?? err.data.statusMessage ?? err.statusMessage ?? 'Erro desconhecido.'
    toast.error(`${msg}`)
  }
})
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogTrigger>
      <UiButton variant="default">Adicionar Novo</UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">Cadastro de Usuário</UiDialogTitle>
        <UiDialogDescription class="text-base">Insira os dados para cadastro.</UiDialogDescription>
      </UiDialogHeader>
      <form id="create-user-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="email">
          <UiFormItem>
            <UiFormLabel>Email</UiFormLabel>
            <UiFormControl>
              <UiInput type="email" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="password">
          <UiFormItem>
            <UiFormLabel>Senha</UiFormLabel>
            <UiFormControl>
              <UiInput type="password" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="roleId">
          <UiFormItem>
            <UiFormLabel>Nivel de Permissão</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField">
                <UiSelectTrigger class="w-full">
                  <UiSelectValue placeholder="Selecione o nível de permissão" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem v-for="role in roles || []" :key="role.id" :value="role.id">
                    {{ role.name }}
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="companyId">
          <UiFormItem>
            <UiFormLabel>Empresa</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField">
                <UiSelectTrigger class="w-full">
                  <UiSelectValue placeholder="Selecione a empresa" />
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

        <UiFormField v-slot="{ componentField }" name="registration">
          <UiFormItem>
            <UiFormLabel>Matrícula</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" />
            </UiFormControl>
            <UiFormDescription> A matrícula deve ser única para cada usuário. </UiFormDescription>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="jobTitle">
          <UiFormItem>
            <UiFormLabel>Cargo</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter class="flex items-end">
        <UiButton form="create-user-form" type="submit">Salvar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
