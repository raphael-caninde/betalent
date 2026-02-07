<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { toast } from 'vue-sonner'
import type ServicesHotServiceMap from '~/components/services/hot-service-map.vue'
import type ServicesColdServiceMap from '~/components/services/cold-service-map.vue'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import type { ServiceOrder } from '~/types/service-order'

definePageMeta({
  breadcrumb: [
    { label: 'Dashboard', to: '/' },
    { label: 'Serviços', to: '/servicos' },
    { label: 'Detalhes', to: '/servicos/[id]' },
  ],
})

useHead({
  title: 'Detalhes do Serviço',
})
const route = useRoute()
const {
  getServiceOrderById,
  addEquipmentToServiceOrder,
  answerServiceOrderQuestions,
  rejectServiceOrderStep,
  getConfinedSpaceServiceOrderById,
  updateServiceOrder,
} = useServiceOrdersApi()

const serviceOrderId = computed(() => route.params.id as string)

const service = ref<ServiceOrder | null>(null)
const rawServiceType = ref<string>('')
const confinedSpaceId = ref<string | null>(null)
const isLoading = ref(true)
const progress = ref(13)

const isConfinedSpace = computed(() => !!confinedSpaceId.value)

onMounted(() => {
  fetchService()
  const timer = setInterval(() => {
    progress.value += Math.floor(Math.random() * 15) + 5
    if (progress.value >= 95) {
      clearInterval(timer)
    }
  }, 500)
})

watch(serviceOrderId, (newId) => {
  if (newId) fetchService()
})

async function fetchService() {
  if (!serviceOrderId.value) return
  isLoading.value = true
  progress.value = 13
  try {
    const { data: response } = await getServiceOrderById(serviceOrderId)
    if (response.value?.id) {
      service.value = response ? response.value : null
      rawServiceType.value = response.value?.serviceType ?? ''

      const { data: confinedSpaceResponse } = await getConfinedSpaceServiceOrderById(response.value.id)
      if (confinedSpaceResponse.value?.id) {
        confinedSpaceId.value = confinedSpaceResponse.value.id
      }
    }
  } catch (error) {
    toast.error('Falha ao carregar os detalhes do serviço.')
    console.error(error)
  } finally {
    isLoading.value = false
    progress.value = 100
  }
}

const hotServiceMapRef = ref<InstanceType<typeof ServicesHotServiceMap> | null>(null)
const coldServiceMapRef = ref<InstanceType<typeof ServicesColdServiceMap> | null>(null)

const activeMapRef = computed(() => {
  return rawServiceType.value === 'TRABALHO SERVIÇO A QUENTE' ? hotServiceMapRef.value : coldServiceMapRef.value
})

const canApproveOrReprove = computed(() => {
  return activeMapRef.value?.permissions?.canSaveChangesAndApprove.value
})

const isServiceFinished = computed(() => service.value?.status === 'FINALIZADA')

async function handleSendAnswers() {
  try {
    if (activeMapRef.value?.validateStep2Answers && !activeMapRef.value.validateStep2Answers()) {
      return
    }

    await activeMapRef.value?.uploadPendingAttachments?.()

    if (activeMapRef.value?.validateAttachmentsSection && !activeMapRef.value.validateAttachmentsSection()) {
      return
    }

    if (activeMapRef.value?.isFormDirty) {
      if (service.value?.id) {
        const payload = { id: serviceOrderId.value, ...activeMapRef.value.serviceOrderForm }
        await updateServiceOrder(service.value.id, payload)
        toast.success('Informações da PT atualizadas com sucesso!')
        await activeMapRef.value.refreshServiceOrder()
      }
    }

    if (hotServiceMapRef.value?.serviceOrderData?.id) {
      const { statusCode } = await answerServiceOrderQuestions(hotServiceMapRef.value.serviceHotForm)
      toast[statusCode === 200 ? 'success' : 'error'](
        statusCode === 200
          ? 'Respostas do serviço a quente enviadas com sucesso!'
          : 'Erro ao enviar respostas do serviço a quente.',
      )

      if (statusCode === 200 && hotServiceMapRef.value.toolForm.equipmentIds.length > 0) {
        const { statusCode } = await addEquipmentToServiceOrder({
          serviceOrderId: hotServiceMapRef.value.serviceOrderData.id,
          equipmentIds: hotServiceMapRef.value.toolForm.equipmentIds,
        })
        toast[statusCode === 201 ? 'success' : 'error'](
          statusCode === 201 ? 'Ferramentas salvas com sucesso!' : 'Erro ao salvar ferramentas.',
        )
        hotServiceMapRef.value?.clearSelectedTools()
      }

      hotServiceMapRef.value?.refreshServiceOrder()
    } else if (coldServiceMapRef.value?.serviceOrderData?.id) {
      const coldResult = await answerServiceOrderQuestions(coldServiceMapRef.value.serviceColdForm)
      toast[coldResult ? 'success' : 'error'](
        coldResult
          ? 'Respostas do serviço a frio enviadas com sucesso!'
          : 'Erro ao enviar respostas do serviço a frio.',
      )

      if (activeMapRef.value?.sendRevalidations) {
        await activeMapRef.value.sendRevalidations()
      }

      if (coldResult && coldServiceMapRef.value.toolForm.equipmentIds.length > 0) {
        const { statusCode } = await addEquipmentToServiceOrder({
          serviceOrderId: coldServiceMapRef.value.serviceOrderData.id,
          equipmentIds: coldServiceMapRef.value.toolForm.equipmentIds,
        })
        toast[statusCode === 201 ? 'success' : 'error'](
          statusCode === 201 ? 'Ferramentas salvas com sucesso!' : 'Erro ao salvar ferramentas.',
        )
        coldServiceMapRef.value?.clearSelectedTools()
      }

      coldServiceMapRef.value?.refreshServiceOrder()
    } else {
      toast.warning('Nenhuma PT foi criada ou selecionada para salvar as respostas.')
    }
  } catch (error) {
    console.error('Falha ao enviar respostas:', error)
    toast.error('Ocorreu um erro ao salvar as respostas. Verifique os dados e tente novamente.')
  }
}

const isReproveModalOpen = ref(false)

async function handleReprove(payload: { reason: string }) {
  const serviceOrderId = activeMapRef.value?.serviceOrderData?.id
  if (!serviceOrderId) {
    toast.warning('Nenhuma PT foi criada ou selecionada para reprovar.')
    return
  }

  const { statusCode } = await rejectServiceOrderStep({
    serviceOrderId,
    reason: payload.reason,
  })

  if (statusCode === 200) {
    isReproveModalOpen.value = false
    toast.success('PT reprovada com sucesso!')
    await activeMapRef.value?.refreshServiceOrder()
  } else {
    toast.error('Ocorreu um erro ao rejeitar.')
  }
}

function handlePrint() {
  if (import.meta.client) {
    window.print()
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <ServicesRejectionHistory class="no-print" />
    <div v-if="!isLoading" class="no-print mt-2 flex items-center justify-between gap-2 md:px-22 lg:px-59">
      <div v-if="canApproveOrReprove && !isServiceFinished" class="flex items-center gap-2">
        <UiButton class="cursor-pointer text-white" variant="secondary" @click="handleSendAnswers">
          Aprovar e Salvar Respostas
        </UiButton>
        <ApprovalDialogApprovalObservation v-model="isReproveModalOpen" @reprove="handleReprove" />
      </div>
      <div class="flex gap-2">
        <NuxtLink :to="`${route.path}/confined-space`">
          <UiButton v-if="isConfinedSpace" variant="default">Espaço Confinado</UiButton>
        </NuxtLink>
        <UiButton @click="handlePrint">Imprimir</UiButton>
      </div>
    </div>
    <div v-if="isLoading" class="flex flex-col items-center justify-center gap-4 p-10">
      <p class="text-lg font-medium">Carregando detalhes do serviço...</p>
      <UiProgress v-model="progress" class="w-1/2" />
    </div>
    <template v-else-if="service">
      <ServicesHotServiceMap v-if="rawServiceType === 'TRABALHO SERVIÇO A QUENTE'" ref="hotServiceMapRef" />
      <ServicesColdServiceMap v-else ref="coldServiceMapRef" />
    </template>
    <div v-else class="flex flex-col items-center justify-center gap-2 p-10">
      <h2 class="text-xl font-semibold">Serviço não encontrado</h2>
      <p class="text-muted-foreground">Não foi possível carregar os detalhes do serviço solicitado.</p>
    </div>
  </div>
</template>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
