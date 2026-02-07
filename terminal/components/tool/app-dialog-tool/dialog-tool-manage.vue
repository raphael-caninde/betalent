<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { watch } from 'vue'
import { useToolApi } from '~/composables/api/use-tool-api'
import type { Tool } from '~/types/tool'
import { updateEquipmentSchema } from '~/utils/schemas/equipment-schema'
import type { ErrorResponse } from '~/types/error-type'

const { updateTool } = useToolApi()

const props = defineProps<{
  open: boolean
  tool: Tool | null
  readonly?: boolean
}>()

const emit = defineEmits(['update:open', 'tool-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateEquipmentSchema as any),
})

watch(
  () => props.tool,
  (tool) => {
    if (tool) {
      const cleaned = {
        ...tool,
        code: tool.code ?? undefined,
      }

      form.setValues(cleaned)
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.tool) return

  try {
    await updateTool(props.tool.id, values)
    toast.success('Ferramenta atualizada com sucesso!')

    emit('update:open', false)
    emit('tool-updated')
  } catch (err) {
    const error = err as ErrorResponse
    const msg = error.data?.message ?? error.data?.statusMessage ?? error.statusMessage ?? 'Erro desconhecido.'
    toast.error(`Erro ao atualizar Ferramenta: ${msg}`)
  }
})

const isReadonly = computed(() => props.readonly === true)

const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))

const dialogDescription = computed(() =>
  isReadonly.value ? 'Veja os dados da Ferramenta ou Equipamento .' : 'Atualize os dados da Ferramenta ou Equipamento.',
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1 text-center">
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription class="text-base">{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-tool-form" class="my-2 space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="code">
          <UiFormItem>
            <UiFormLabel>Codigo</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="PROD-BETA-42"
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
            </UiFormControl>
            <UiFormDescription> Este é o código único para identificar a ferramenta. </UiFormDescription>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter v-if="!props.readonly" class="flex items-end">
        <UiButton form="update-tool-form" type="submit"> Salvar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
