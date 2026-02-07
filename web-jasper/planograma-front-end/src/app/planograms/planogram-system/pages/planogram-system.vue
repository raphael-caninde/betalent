<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import LogoIcon from '@/core/components/icons/logo-icon.vue'
import TopSection from '@/core/components/top-section.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import { useFixtureComponent } from '../../planogram-management/model/hooks/use-get-fixture-component'
import { useGetPublicPlanogram } from '../model/use-get-public-planogram'
import PlanogramSystemCommentModal from './components/planogram-system-comment-modal.vue'

const route = useRoute()
const tenantId = ref(route.query.tenant_id as string)
const planogramId = ref(route.query.planogram_id as string)
const storeId = ref(route.query.store_id as string)

const isVisibleCommentModal = ref(false)
const params = computed(() => {
  return { tenantId: tenantId.value, planogramId: planogramId.value, storeId: storeId.value }
})
const { data } = useGetPublicPlanogram(params)

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(computed(() => 'GONDOLA'))
</script>

<template>
  <header
    class="h-[102px] w-full border-b border-b-neutral-200 bg-neutral-50 dark:bg-neutral-950 dark:border-b-neutral-800 px-6 flex items-center justify-between"
  >
    <RouterLink to="/login">
      <LogoIcon class="h-[29px] max-md:h-[23px]" />
    </RouterLink>
  </header>

  <div class="p-8 bg-neutral-900">
    <TopSection title="Sistema de Planograma" />

    <div
      class="bg-neutral-950 px-8 py-4 rounded-lg flex items-center justify-between gap-5 flex-col lg:flex-row"
    >
      <div class="w-full flex">
        <span class="font-semibold mr-3">Loja:</span>
        <span class="font-semibold">{{ data?.storeName }}</span>
      </div>

      <div
        class="flex justify-between gap-2 w-full border-b-2 border-dashed border-neutral-300 dark:border-neutral-700 lg:border-b-0 lg:justify-normal"
      >
        <span class="font-medium mr-3">Planograma:</span>
        <span class="dark:text-neutral-500">{{ data?.name }}</span>
      </div>

      <div
        class="flex justify-between gap-2 w-full border-b-2 border-dashed border-neutral-300 dark:border-neutral-700 lg:border-b-0 lg:justify-normal"
      >
        <span class="font-medium mr-3">Criado em:</span>
        <span class="dark:text-neutral-500">{{
          DateHelpers.isoToLocaleDateString(data?.createdAt)
        }}</span>
      </div>

      <div
        class="flex justify-between gap-2 w-full border-b-2 border-dashed border-neutral-300 dark:border-neutral-700 lg:border-b-0 lg:justify-normal"
      >
        <span class="font-medium mr-3">Planograma Nº:</span>
        <span class="dark:text-neutral-500">{{ data?.id }}</span>
      </div>

      <div class="w-full lg:max-w-[214px]">
        <Button
          class="!rounded-full h-9 w-full lg:max-w-[214px]"
          label="Comentar Planograma"
          @click="isVisibleCommentModal = true"
          fluid
        />
      </div>
    </div>

    <div class="w-full bg-neutral-950 py-10 mt-8 px-8">
      <div class="flex gap-2">
        <p>Zoom</p>
        <ToggleSwitch v-model="isZoomActive" />
      </div>
      <div class="flex h-fit py-10 pb-14 px-10 overflow-auto">
        <KeepAlive :include="keepAliveInclude">
          <component
            :is="CurrentComponent"
            ref="componentRef"
            v-model:gondulas="data"
            :clickOnProducts="() => {}"
            class="trasnform max-md:scale-75 max-md:mx-0 gondola"
            :public-zoom="true"
          />
        </KeepAlive>
      </div>
    </div>

    <PlanogramSystemCommentModal v-model:is-visible-comment-modal="isVisibleCommentModal" />
  </div>
</template>
