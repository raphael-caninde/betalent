<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import LogoIcon from '@/core/components/icons/logo-icon.vue'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'
import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { CheckInAndCheckOutHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/check-in-and-check-out-hooks'

import { useFixtureComponent } from '../../../planogram-management/model/hooks/use-get-fixture-component'
import CheckInModal from './check-in-modal.vue'
import CheckOutModal from './check-out-modal.vue'

const { checkInModal, checkOutModal } = storeToRefs(useScheduledVisitsStore.CheckInAndCheckOut())
const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const { useGetScheduledVisit } = CheckInAndCheckOutHooksFactory()

const router = useRouter()
const hash = router.currentRoute.value.params.id as string

const params = computed(() => {
  return hash
})
const { data: scheduledVisit } = useGetScheduledVisit(params)

const paramsPlanogramMount = computed(() => {
  return { planogramId: scheduledVisit.value?.data.planogramId }
})
const { data: gondulas } = useGetPlanogramsMount(paramsPlanogramMount)

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)

type ScheduledVisitData = NonNullable<typeof scheduledVisit.value>['data']

const cardStructure = computed<
  Array<{
    title: string
    field: keyof ScheduledVisitData
    visible: boolean
  }>
>(() => {
  return [
    { title: 'Empresa', field: 'tenantName', visible: true },
    { title: 'Loja', field: 'storeName', visible: true },
    { title: 'Planograma', field: 'planogramName', visible: true },
    { title: 'Endereço', field: 'completeAddress', visible: true },
    { title: 'Responsável', field: 'responsiblePerson', visible: true },
    { title: 'Telefone', field: 'phone', visible: true },
    { title: 'Agendamento', field: 'scheduledDatetime', visible: true },
    { title: 'Tempo Previsto para Execução', field: 'estimatedExecutionTime', visible: true },
    {
      title: 'Check-In Realizado em:',
      field: 'checkIn',
      visible: !!scheduledVisit.value?.data.checkIn
    },
    {
      title: 'Check-Out Realizado em:',
      field: 'checkIn',
      visible: !!scheduledVisit.value?.data.checkOut
    }
  ]
})
</script>

<template>
  <div
    class="bg-neutral-100 dark:bg-neutral-900 flex flex-col pt-[102px] h-dvh w-full overflow-auto"
  >
    <header
      class="z-50 h-[102px] fixed top-0 w-full border-b border-b-neutral-200 bg-neutral-50 dark:bg-neutral-950 dark:border-b-neutral-800 px-6 flex items-center justify-between"
    >
      <RouterLink to="/login">
        <LogoIcon class="h-[29px] max-md:h-[23px]" />
      </RouterLink>
    </header>

    <div class="m-8 mb-0">
      <h1 class="dark:text-neutral-400 text-neutral-600 font-semibold text-[32px]">
        Visitas Programadas
      </h1>
    </div>

    <div
      class="flex flex-col m-8 p-7 bg-neutral-50 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 rounded-xl"
    >
      <div class="w-full">
        <div
          class="flex flex-col gap-y-4 xl:grid xl:grid-cols-[auto_auto_auto_auto_auto] xl:gap-x-5 xl:gap-y-8"
        >
          <div
            v-for="({ title, field, visible }, index) in cardStructure"
            :key="index"
            class="flex border-b-2 border-dashed border-neutral-300 dark:border-neutral-700 justify-between gap-2 pb-1 xl:flex-col xl:border-none"
            :class="!visible && 'hidden'"
          >
            <p class="font-semibold">{{ title }}:</p>
            <p>{{ scheduledVisit?.data?.[field] }}</p>
          </div>
        </div>
        <div v-if="!scheduledVisit?.data.checkIn" class="flex justify-end pt-8">
          <Button @click="checkInModal = true" rounded class="w-full xl:w-48 h-10"
            >Realizar Check-in</Button
          >
        </div>
      </div>
    </div>

    <section
      v-if="scheduledVisit?.data.checkIn"
      class="flex flex-col m-8 mb-28 mt-0 p-4 md:p-7 bg-neutral-50 dark:bg-neutral-950 text-neutral-600 rounded-xl max-2lg:"
    >
      <div class="flex flex-col md:flex-row justify-between pb-8 gap-4">
        <span class="flex items-center gap-2">Zoom<ToggleSwitch v-model="isZoomActive" /></span>
        <p>
          <span class="font-semibold">Observações da Loja: </span><span class="font-base"></span>
        </p>
        <p v-if="scheduledVisit?.data.checkIn && scheduledVisit?.data.checkOut">
          <span class="font-semibold">Observações do Promotor: </span
          ><span class="font-base"></span>
        </p>
      </div>
      <div class="h-fit py-10">
        <div
          class="w-full h-fit px-10 overflow-x-auto overflow-y-hidden pb-12 max-md:pb-0 max-md:px-0 flex"
          data-contextmenu-id="workspace"
        >
          <KeepAlive :include="keepAliveInclude">
            <CurrentComponent
              :is-creation="false"
              ref="componentRef"
              :clickOnProducts="() => {}"
              v-model:gondulas="gondulas"
              public-zoom
              class="trasnform max-md:scale-75 max-md:mx-0 gondola"
            />
          </KeepAlive>
        </div>
      </div>
    </section>

    <div
      v-if="scheduledVisit?.data.checkIn && !scheduledVisit?.data.checkOut"
      class="fixed bottom-0 inset-x-0 z-20 flex justify-end bg-neutral-50 dark:bg-neutral-950 shadow-2xl shadow-neutral-900 dark:shadow-neutral-200"
    >
      <Button
        @click="checkOutModal = true"
        rounded
        class="h-12 m-5 p-8"
        label="Realizar Check-Out"
      />
    </div>

    <CheckInModal />

    <CheckOutModal />
  </div>
</template>
