<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { useAreasApi } from '~/composables/api/use-areas-api'
import { MAP_IMAGE_URL } from '~/utils/constants'
import { ref } from 'vue'
import { useRoute, navigateTo } from '#app'
import { ServiceTypeColorHex, ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { TrafficCone, CircleSlash } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'

definePageMeta({
  breadcrumb: [
    { label: 'Serviços', to: '/servicos' },
    { label: 'Criar serviço', to: '/servicos/criar' },
  ],
})

const route = useRoute()

const { role } = useLoggedUserInfo()

const point = ref({ x: 0, y: 0 })

const ServiceTypes = {
  HOT: 'hot-work',
  COLD: 'cold-work',
} as const

const formSchema = toTypedSchema(
  z.object({
    areaId: z.string({ required_error: 'Selecione uma área.' }).min(1, 'Selecione uma área.'),
    serviceType: z.enum([ServiceTypes.HOT, ServiceTypes.COLD], {
      required_error: 'Selecione o tipo de serviço.',
    }),
    activityClassification: z.nativeEnum(ActivityClassificationEnum, {
      required_error: 'Selecione a classificação.',
    }),
    risks: z.array(z.nativeEnum(ServiceTypeEnum)).default([]),
  }),
)

const { handleSubmit, values: form } = useForm({
  validationSchema: formSchema,
  initialValues: {
    risks: [],
  },
})

const riskOptions = Object.values(ServiceTypeEnum).filter(
  (v) =>
    v !== ServiceTypeEnum.A_QUENTE &&
    v !== ServiceTypeEnum.A_FRIO &&
    v !== ServiceTypeEnum.TOXICO_OU_INFLAMAVEL &&
    v !== ServiceTypeEnum.GERAL,
)

const classificationOptions = Object.values(ActivityClassificationEnum)

const onPointUpdated = (newPoint: { x: number; y: number }) => {
  point.value = newPoint
}

const handleAreaChange = () => {
  const selectedArea = (areas.value || []).find((area) => area.id === form.areaId)
  if (selectedArea) {
    setPoint(Number(selectedArea.longitude), Number(selectedArea.latitude))
  }
}

function setPoint(x: number, y: number) {
  point.value = { x, y }
}

const goToCreateServicePage = handleSubmit(() => {
  const hasPermission = role.value === 'ADMINISTRATOR' || role.value === 'MAINTENANCE'

  if (!hasPermission) {
    toast.error('Acesso Negado', { description: 'Você não possui permissão para criar um serviço.' })
    return
  }

  const basePath = route.fullPath.replace(/\/criar\/?$/, '')
  const targetPath = form.serviceType === ServiceTypes.HOT ? `${basePath}/criar-a-quente` : `${basePath}/criar-a-frio`

  navigateTo({
    path: targetPath,
    query: {
      areaId: form.areaId,
      serviceType: form.serviceType,
      activityClassification: form.activityClassification,
      pointX: point.value.x,
      pointY: point.value.y,
      risks: form.risks,
    },
  })
})

const areasApi = useAreasApi()
const { data: areasData } = areasApi.getAreas()

const areas = computed(() => areasData.value?.data || [])

const isAllowedDate = (() => {
  /*
    apenas para teste 
    Segunda-feira (dia 6 de outubro de 2025) às 07:30
    // const segunda = new Date(2025, 9, 6, 7, 29);

    Terça-feira (dia 7 de outubro de 2025) às 12:59
    // const terca = new Date(2025, 9, 7, 12, 59);
  */

  const now = new Date()
  const day = now.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const hours = now.getHours()
  const minutes = now.getMinutes()

  // Segunda-feira das 07:30 em diante
  if (day === 1 && (hours > 7 || (hours === 7 && minutes >= 30))) {
    return true
  }
  // Terça-feira até 12:00
  if (day === 2 && (hours < 12 || (hours === 12 && minutes === 0))) {
    return true
  }
  return false
})()

function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
</script>

<template>
  <div class="flex gap-8">
    <!-- Coluna da imagem com clique -->
    <div class="w-4/5">
      <MapImageClick :image-src="MAP_IMAGE_URL" :initial-point="point" @point-updated="onPointUpdated" />
    </div>
    <!-- Coluna do formulário -->
    <div class="w-1/6">
      <form class="flex max-w-52 flex-col items-center space-y-4" @submit="goToCreateServicePage">
        <h2 class="text-center text-xl font-bold">Novo Serviço</h2>
        <UiFormField v-slot="{ componentField }" name="areaId">
          <UiFormItem class="w-full">
            <UiFormLabel class="mb-1 block">Área</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" class="w-full" @update:model-value="handleAreaChange">
                <UiSelectTrigger class="min-w-full">
                  <UiSelectValue placeholder="Seleciona a Área" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem v-for="area in areas || []" :key="area.id" :value="String(area.id)">
                    <span>{{ area.name }}</span>
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="serviceType">
          <UiFormItem class="w-full">
            <UiFormLabel class="mb-1 block">Tipo de Serviço</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" class="w-full">
                <UiSelectTrigger class="min-w-full">
                  <UiSelectValue placeholder="Selecione o tipo serviço" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem :value="ServiceTypes.HOT">
                    <TrafficCone color="#ff0000" />
                    <span>Serviço a Quente</span>
                  </UiSelectItem>
                  <UiSelectItem :value="ServiceTypes.COLD">
                    <TrafficCone color="#41BCEA" />
                    <span>Serviço a Frio</span>
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="risks">
          <UiFormItem class="w-full">
            <UiFormLabel class="mb-1 block">Riscos Adicionais</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" class="w-full" multiple>
                <UiSelectTrigger class="min-w-full">
                  <UiSelectValue class="max-w-39 overflow-hidden text-ellipsis">
                    <template #default>
                      <template v-if="form.risks && form.risks.length > 0">
                        {{ form.risks.join(', ') }}
                      </template>
                      <template v-else>
                        <span>Selecione os riscos</span>
                      </template>
                    </template>
                  </UiSelectValue>
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem v-for="risk in riskOptions" :key="risk" :value="risk">
                    <CircleSlash stroke-width="3" :color="ServiceTypeColorHex[risk]" class="mr-2" />
                    <span>{{ toTitleCase(risk) }}</span>
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
            <div v-if="form.risks && form.risks.length > 0" class="mt-2 flex flex-wrap gap-2">
              <UiBadge
                v-for="risk in form.risks"
                :key="risk"
                :style="{ backgroundColor: ServiceTypeColorHex[risk] }"
                class="text-white"
              >
                <span class="max-w-39 overflow-hidden text-ellipsis">
                  {{ toTitleCase(risk) }}
                </span>
              </UiBadge>
            </div>
          </UiFormItem>
        </UiFormField>

        <UiFormField v-slot="{ componentField }" name="activityClassification">
          <UiFormItem class="w-full">
            <UiFormLabel class="mb-1 block">Classificação</UiFormLabel>
            <UiFormControl>
              <UiSelect v-bind="componentField" class="w-full max-w-52">
                <UiSelectTrigger class="max-w-39 min-w-full">
                  <UiSelectValue placeholder="Selecione a classificação" />
                </UiSelectTrigger>
                <UiSelectContent>
                  <UiSelectItem
                    v-for="classification in classificationOptions"
                    :key="classification"
                    :value="classification"
                  >
                    <span>{{ toTitleCase(classification) }}</span>
                  </UiSelectItem>
                </UiSelectContent>
              </UiSelect>
            </UiFormControl>
            <UiFormMessage />
          </UiFormItem>
        </UiFormField>

        <template v-if="form.activityClassification !== ActivityClassificationEnum.ATIVIDADE_CRITICA_PLANEJADA">
          <!-- Restante do formulário (botão Criar etc) -->
          <div class="flex w-full justify-center pt-4">
            <UiButton type="submit" class="w-full">Criar</UiButton>
          </div>
        </template>
        <template v-else>
          <div v-if="isAllowedDate" class="flex w-full justify-center pt-4">
            <UiButton type="submit" class="w-full">Criar</UiButton>
          </div>
          <div v-else class="mt-4 flex justify-center">
            <span class="relative inline-block px-4 py-2 text-center font-bold text-red-600">
              ATENÇÃO: A criação de PT para Atividade Planejada só é permitida de segunda-feira às 07:30 até terça-feira
              às 12:00.
            </span>
          </div>
        </template>
      </form>
    </div>
  </div>
</template>
