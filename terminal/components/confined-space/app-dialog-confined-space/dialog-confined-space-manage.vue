<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { watch } from 'vue'
import { useConfinedSpaceApi } from '~/composables/api/use-confined-space-api'
import type { ConfinedSpace } from '~/types/confined-space'
import { updateConfinedSpaceSchema } from '~/utils/schemas/confined-space-chema'

const { updateConfinedSpace } = useConfinedSpaceApi()

const props = defineProps<{
  open: boolean
  confinedSpace: ConfinedSpace | null
  readonly?: boolean
}>()

const emit = defineEmits(['update:open', 'confined-space-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateConfinedSpaceSchema as any),
})

watch(
  () => props.confinedSpace,
  (confinedSpace) => {
    if (confinedSpace) {
      const cleaned = {
        ...confinedSpace,
      }

      form.setValues(cleaned)
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.confinedSpace) return

  try {
    await updateConfinedSpace(props.confinedSpace.id, values)
    toast.success('Espaço confinado atualizado com sucesso!')

    emit('update:open', false)
    emit('confined-space-updated')
  } catch {
    toast.error('Erro ao atualizar Espaço Confinado.')
  }
})

const isReadonly = computed(() => props.readonly === true)

const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))

const dialogDescription = computed(() =>
  isReadonly.value ? 'Veja os dados do Espaço Confinado.' : 'Atualize os dados do Espaço Confinado.',
)
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader class="flex flex-col items-start gap-1">
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription class="text-base">{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-confined-space-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" v-bind="componentField" :readonly="props.readonly" :disabled="props.readonly" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="tag">
          <UiFormItem>
            <UiFormLabel>Tag</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="TAG-001"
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
        <UiButton form="update-confined-space-form" type="submit"> Salvar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
