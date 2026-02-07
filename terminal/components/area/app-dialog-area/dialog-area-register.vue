<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toast } from 'vue-sonner'
import { useAreasApi } from '~/composables/api/use-areas-api'
import { createAreaSchema } from '~/utils/schemas/area-schema'
import { MAP_IMAGE_URL } from '~/utils/constants'

const { createArea } = useAreasApi()

const showLocationModal = ref(false)

const point = ref({ x: 0, y: 0 })

const onPointUpdated = (newPoint: { x: number; y: number }) => {
  point.value = newPoint
}

const savePoint = () => {
  form.setFieldValue('longitude', String(point.value.x))
  form.setFieldValue('latitude', String(point.value.y))
  showLocationModal.value = false
}

const emit = defineEmits(['update:open', 'area-added'])

const props = defineProps<{
  open: boolean
}>()

const form = useForm({
  validationSchema: toTypedSchema(createAreaSchema as any),
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createArea(values)
    toast.success('adicionada com sucesso!')
    form.resetForm()

    emit('update:open', false)
    emit('area-added')
  } catch (error) {
    toast.error(`Erro ao adicionar área/equipamento: ${error}`)
  }
})
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogTrigger>
      <UiButton variant="default">Adicionar</UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="my-2 max-h-screen overflow-auto" @open-auto-focus.prevent>
      <UiDialogHeader>
        <UiDialogTitle class="text-2xl">Cadastro de Àreas/Equipamentos</UiDialogTitle>
        <UiDialogDescription class="text-base">Insira os dados para cadastro.</UiDialogDescription>
      </UiDialogHeader>
      <form id="create-area-form" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput type="text" placeholder="Area X" v-bind="componentField" />
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>
        <UiFormField v-if="point.x !== 0 && point.y !== 0" name="locationPreview">
          <UiFormItem>
            <UiFormLabel>Pré-visualização da localização</UiFormLabel>
            <UiFormControl>
              <MapPreview :image-src="MAP_IMAGE_URL" :point="point" />
            </UiFormControl>
          </UiFormItem>
        </UiFormField>
      </form>
      <UiDialogFooter>
        <UiButton variant="outline" @click="showLocationModal = true">Inserir Localização</UiButton>
        <UiButton form="create-area-form" type="submit">Adicionar </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>

  <UiDialog :open="showLocationModal" @update:open="showLocationModal = $event">
    <UiDialogContent class="h-[70vh] !w-[70vw] !max-w-[70vw] overflow-auto">
      <UiDialogHeader>
        <UiDialogTitle class="text-2xl font-semibold"> Selecione o ponto na imagem </UiDialogTitle>
        <UiDialogDescription class="text-base">
          Clique na imagem para marcar a localização desejada.
        </UiDialogDescription>
      </UiDialogHeader>

      <div class="mt-4">
        <MapImageClick :image-src="MAP_IMAGE_URL" :initial-point="point" @point-updated="onPointUpdated" />
      </div>

      <UiDialogFooter>
        <div class="flex w-full justify-end">
          <UiButton @click="savePoint">Salvar</UiButton>
        </div>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
