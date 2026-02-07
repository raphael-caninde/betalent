<script setup lang="ts">
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { toBrDateTime } from '~/composables/utils/use-formatter-date'

const route = useRoute()
const serviceOrderApi = useServiceOrdersApi()
const serviceOrderId = computed(() => route.params.id as string)

const { data: serviceOrder, pending } = serviceOrderApi.getServiceOrderById(serviceOrderId)

const hasRejectionHistory = computed(() => {
  return (serviceOrder.value?.stepRejectionHistories?.length || 0) > 0
})
</script>

<template>
  <div
    v-if="!pending && hasRejectionHistory"
    class="mx-auto mb-4 max-w-3xl min-w-2xl rounded-lg border border-slate-200 bg-slate-50 p-3"
  >
    <h3 class="text-base font-semibold">Histórico de Reprovações</h3>
    <table class="mt-2 w-full border-collapse text-sm">
      <thead>
        <tr>
          <th class="border border-slate-300 bg-slate-100 p-2 text-left font-semibold">Etapa Reprovada</th>
          <th class="border border-slate-300 bg-slate-100 p-2 text-left font-semibold">Reprovado Por</th>
          <th class="border border-slate-300 bg-slate-100 p-2 text-left font-semibold">Motivo</th>
          <th class="border border-slate-300 bg-slate-100 p-2 text-left font-semibold">Data</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in serviceOrder.stepRejectionHistories" :key="item.id">
          <td class="border border-slate-300 p-2 text-left">{{ item.step.name }}</td>
          <td class="border border-slate-300 p-2 text-left">{{ item.rejectedByEmployee.name }}</td>
          <td class="border border-slate-300 p-2 text-left">{{ item.reason }}</td>
          <td class="border border-slate-300 p-2 text-left">{{ toBrDateTime(item.createdAt) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
