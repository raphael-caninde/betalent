<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import type { ServiceOrder } from '~/types/service-order'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { FetchError } from 'ofetch'

definePageMeta({
  breadcrumb: [
    { label: 'Serviços', to: '/servicos' },
    { label: 'Criar serviço a frio', to: '/servicos/criar-a-frio' },
  ],
})

useHead({
  title: 'Criar Serviço a Frio',
})

const route = useRoute()
const workspaceSlug = computed(() => {
  return route.params.workspace as string
})

const coldServiceMapRef = ref<{ serviceOrderForm: ServiceOrder; validateForm: () => boolean } | null>(null)

const { createServiceOrder } = useServiceOrdersApi()

async function handleCreateServiceOrder() {
  if (!coldServiceMapRef.value) {
    toast.error('Erro: Não foi possível obter os dados do formulário.')
    return
  }

  const isFormValid = coldServiceMapRef.value.validateForm()

  if (!isFormValid) {
    return
  }

  try {
    const { data: newServiceOrder, statusCode } = await createServiceOrder(coldServiceMapRef.value!.serviceOrderForm)

    if (statusCode === 201 && newServiceOrder?.id) {
      toast.success('PT criada com sucesso!', {
        description: `Carregando questões para a OS ID: ${newServiceOrder.id}`,
      })
      navigateTo(`/${workspaceSlug.value}/servicos/${newServiceOrder.id}`)
    } else {
      toast.error('Erro: A resposta da criação da PT foi inválida.')
    }
  } catch (error) {
    if (error instanceof FetchError && error.data) {
      toast.error('Erro de validação ao criar PT', {
        description: 'Verifique os dados e tente novamente.',
        duration: 10000,
      })
    } else {
      console.error('Erro inesperado ao criar OS:', error)
      toast.error('Erro ao criar PT', {
        description: 'Um problema inesperado ocorreu. Tente novamente mais tarde.',
      })
    }
  }
}
</script>
<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-start gap-2 md:px-22 lg:px-54">
      <UiButton
        v-if="useRoute().path === `/${workspaceSlug}/servicos/criar-a-frio`"
        variant="default"
        @click="handleCreateServiceOrder"
      >
        Criar PT
      </UiButton>
    </div>
    <ServicesColdServiceMap ref="coldServiceMapRef" />
  </div>
</template>
