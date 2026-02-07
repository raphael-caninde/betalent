<script setup lang="ts">
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { toast } from 'vue-sonner'
import { watch, ref, computed } from 'vue'
import { updateAreaSchema } from '~/utils/schemas/area-schema'
import type { Area } from '~/types/area'
import { useAreasApi } from '~/composables/api/use-areas-api'
import { MAP_IMAGE_URL } from '~/utils/constants'

const { updateArea } = useAreasApi()

const props = defineProps<{
  open: boolean
  area: Area | null
  readonly?: boolean
}>()

const emit = defineEmits(['update:open', 'area-updated'])

const form = useForm({
  validationSchema: toTypedSchema(updateAreaSchema as any),
})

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

watch(
  () => props.area,
  (area) => {
    if (area) {
      const cleaned = { ...area }
      form.setValues(cleaned)
      point.value = {
        x: Number(area.longitude ?? 0),
        y: Number(area.latitude ?? 0),
      }
    }
  },
  { immediate: true },
)

const onSubmit = form.handleSubmit(async (values) => {
  if (!props.area) return

  try {
    await updateArea(props.area.id, values)
    toast.success('Area atualizada com sucesso!')
    emit('update:open', false)
    emit('area-updated')
  } catch {
    toast.error('Erro ao atualizar Area.')
  }
})

const isReadonly = computed(() => props.readonly === true)
const dialogTitle = computed(() => (isReadonly.value ? 'Visualizar' : 'Editar'))
const dialogDescription = computed(() => (isReadonly.value ? 'Veja os dados da Area.' : 'Atualize os dados da Area.'))
</script>

<template>
  <UiDialog :open="props.open" @update:open="emit('update:open', $event)">
    <UiDialogContent class="my-2 max-h-screen overflow-auto">
      <UiDialogHeader>
        <UiDialogTitle class="text-2xl font-bold">{{ dialogTitle }}</UiDialogTitle>
        <UiDialogDescription>{{ dialogDescription }}</UiDialogDescription>
      </UiDialogHeader>
      <form id="update-area-form" class="space-y-2" @submit="onSubmit">
        <UiFormField v-slot="{ componentField }" name="name">
          <UiFormItem>
            <UiFormLabel>Nome</UiFormLabel>
            <UiFormControl>
              <UiInput
                type="text"
                placeholder="Area X"
                v-bind="componentField"
                :readonly="props.readonly"
                :disabled="props.readonly"
              />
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
      <UiDialogFooter v-if="!props.readonly" class="flex justify-end gap-2">
        <UiButton variant="outline" @click="showLocationModal = true">Atualizar Localização</UiButton>
        <UiButton form="update-area-form" type="submit">Salvar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>

  <UiDialog :open="showLocationModal" @update:open="showLocationModal = $event">
    <UiDialogContent class="max-h-screen overflow-auto">
      <UiDialogHeader>
        <UiDialogTitle class="text-2xl font-semibold"> Selecione o ponto na imagem </UiDialogTitle>
        <UiDialogDescription class="text-base">
          Clique na imagem para marcar a localização desejada.
        </UiDialogDescription>
      </UiDialogHeader>

      <div class="mt-4">
        <MapImageClick :image-src="MAP_IMAGE_URL" :initial-point="point" @point-updated="onPointUpdated" />
      </div>

      <UiDialogFooter class="mt-4 w-full justify-end gap-2">
        <UiButton v-if="!props.readonly" @click="savePoint">Salvar</UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
