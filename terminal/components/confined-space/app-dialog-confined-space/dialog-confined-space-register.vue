<script setup lang="ts">
import { useForm } from 'vee-validate'

import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { useConfinedSpaceApi } from '~/composables/api/use-confined-space-api'
import { createConfinedSpaceSchema } from '~/utils/schemas/confined-space-chema'

const { createConfinedSpace } = useConfinedSpaceApi()

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits(['update:open', 'confined-space-added'])

const form = useForm({
  validationSchema: toTypedSchema(createConfinedSpaceSchema as any),
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createConfinedSpace(values)

    toast.success('Espaço confinado adicionado com sucesso!')
    form.resetForm()

    emit('update:open', false)
    emit('confined-space-added')
  } catch (error) {
    toast.error(`Erro ao adicionar espaço confinado: ${error}`)
  }
})
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogTrigger>
      <UiButton variant="default">Adicionar Novo </UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="my-2" @open-auto-focus.prevent>
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">Cadastro de Espaço Confinado</UiDialogTitle>
        <UiDialogDescription class="text-base">Insira os dados para cadastro.</UiDialogDescription>
      </UiDialogHeader>
      <form id="create-confined-space-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="tag">
          <UiFormItem>
            <UiFormLabel>Tag</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="TAG-123" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter class="flex items-end">
        <UiButton form="create-confined-space-form" type="submit"> Salvar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
