<script setup lang="ts">
import { XIcon } from 'lucide-vue-next'

const open = defineModel<boolean>()
const emit = defineEmits(['reprove'])

const { handleSubmit } = useForm({
  initialValues: {
    reason: '',
  },
})

const onSubmit = handleSubmit((values) => {
  emit('reprove', values)
})
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogTrigger as-child>
      <UiButton variant="destructive" class="cursor-pointer">
        <XIcon class="size-4" />
        Reprovar
      </UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="sm:max-w-[425px]">
      <UiDialogHeader>
        <UiDialogTitle>Motivo da reprovação</UiDialogTitle>
        <UiDialogDescription> Adicione um motivo e a descrição da reprovação </UiDialogDescription>
      </UiDialogHeader>
      <form class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="reason">
          <UiFormItem>
            <UiFormLabel>Observações</UiFormLabel>
            <UiFormControl>
              <UiTextarea placeholder="Explique o motivo da reprovação" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
        <UiDialogFooter>
          <UiButton type="submit" variant="destructive"> Reprovar </UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>
