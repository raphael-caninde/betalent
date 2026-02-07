<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import AppTrade from '@/assets/images/app-trade.png'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'

import {
  PlanogramHistoryHooks,
  PlanogramVersionsHooks
} from '../../../../../../core/infra/service/planogram-history-service'
import useMountHistoryPlanogramOnScreenWebjasper from '../../../model/hooks/edit-planogram/use-mount-history-planogram-on-screen-webjasper'

const route = useRoute()
const { formatSavePlanogramBody, usePutCreatePlanogram } = useCreatePlanogramActions()
const { putCreatedPlanogram } = usePutCreatePlanogram()
const { useGetHistoryById, useSavePlanogram } = CreateOrEditPlanogramFactory()
const { historyId, versionId, onlyView } = storeToRefs(useCreateGondolaStore())
const { mutateAsync: savePlanogram } = useSavePlanogram()
const { mutateAsync: savePlanogramHistory } = PlanogramHistoryHooks.useSavePlanogramHistory()

const params = computed(() => {
  const queries = route.query
  const companyId = Number(queries.companyId)
  const planogramId = Number(queries.planogramId)
  const storeId = Number(queries.storeId)

  return {
    planogramId: planogramId,
    storeId: storeId,
    tenantId: companyId
  }
})

const { data: historyList } = PlanogramHistoryHooks.useGetHistory(params)
const { data: planogramVersions } = PlanogramVersionsHooks.useGetPlanogramVersions(params)

const modifiedPointParams = computed(() => {
  const queries = route.query
  const companyId = Number(queries.companyId)
  const planogramId = Number(queries.planogramId)
  const storeId = Number(queries.storeId)

  return {
    planogramId: planogramId,
    storeId: storeId,
    tenantId: companyId,
    historyId: historyId.value
  }
})

const { data: modificationPoint } = useGetHistoryById(modifiedPointParams)

const savedVersionParams = computed(() => {
  const queries = route.query
  const companyId = Number(queries.companyId)
  const planogramId = Number(queries.planogramId)
  const storeId = Number(queries.storeId)

  return {
    planogramId: planogramId,
    storeId: storeId,
    tenantId: companyId,
    versionId: versionId.value
  }
})

const { data: savedVersion } = PlanogramVersionsHooks.useGetSavedVersion(savedVersionParams)

const isVisible = defineModel<boolean>('isVisible')

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

function handleClickOutside(event: MouseEvent) {
  if ((event.target as HTMLElement).closest('.history-button')) return

  if (
    !(event.target as HTMLElement).closest('.history') ||
    (event.target as HTMLElement).closest('.close')
  ) {
    isVisible.value = false
  }
}

function setVersionPoint(id: number) {
  versionId.value = id
  onlyView.value = true
}

watch(savedVersion, () => {
  if (!savedVersion.value) return
  // useMountHistoryPlanogramOnScreenWebjasper(savedVersion.value)
})

function setModifiedPoint(id: number) {
  historyId.value = id
  onlyView.value = true
}

watch(modificationPoint, () => {
  if (!modificationPoint.value) return
  useMountHistoryPlanogramOnScreenWebjasper(modificationPoint.value)
})

async function handleSavePlanogram() {
  const savePlanogramBody = formatSavePlanogramBody()
  await savePlanogram(savePlanogramBody)

  await savePlanogramHistory(savePlanogramBody)

  historyId.value = undefined
  versionId.value = undefined

  putCreatedPlanogram()
}

const tab = ref('0')

watch(tab, () => {
  historyId.value = undefined
  versionId.value = undefined
})
</script>

<template>
  <div
    class="sidebar flex overflow-hidden overflow-y-auto flex-col fixed w-fit h-[calc(100dvh-102px)] bottom-0 right-0 z-[70] bg-neutral-50 dark:bg-neutral-950 max-w-[439px]"
  >
    <div>
      <i class="pi pi-times !text-xl absolute right-6 top-7" />
      <div class="py-8 mb-4 border-b border-neutral400 dark:border-neutral-900 flex">
        <p class="font-bold text-lg px-6 text-neutral-600">Históricos</p>
      </div>

      <Tabs v-model:value="tab">
        <TabList class="tab-phyisical-spaces history-button">
          <Tab value="0">Montagens</Tab>
          <Tab value="1">Enviado Cliente</Tab>
        </TabList>
        <TabPanels>
          <TabPanel value="0">
            <div class="px-6">
              <p class="text-sm text-neutral-500">
                Pressione <span class="font-bold">cmd</span> ou
                <span class="font-bold">ctrl + z</span> para voltar a versão anterior ou clique
                visualizar uma das versões anteriores e após confirmar aplique a versão desejada.
              </p>

              <div class="mt-10 flex flex-col gap-8 pb-10">
                <div class="flex items-center" v-for="history in historyList" :key="history.id">
                  <div class="relative">
                    <img class="w-10 h-10" :src="AppTrade" alt="" />
                    <div
                      class="absolute z-50 align-x-center-absolute w-[1px] h-[32px] top-full bg-neutral-300"
                    ></div>
                  </div>

                  <div class="ml-4">
                    <div class="text-xs text-neutral-500">
                      {{ DateTimeHelpers.isoToLocateDateTimeString2(history.created_at) }}
                    </div>
                    <div class="text-sm">{{ history.name }}</div>
                  </div>

                  <Button
                    v-if="history.id === historyId"
                    class="!h-3 !px-5 ml-auto !text-sm history-button"
                    rounded
                    label="Aplicar"
                    @click="handleSavePlanogram"
                  />
                  <Button
                    v-else
                    class="!text-neutral-500 !h-3 !text-sm ml-auto history-button"
                    label="Visualizar"
                    link
                    @click="() => setModifiedPoint(history.id)"
                  />
                </div>
              </div>
            </div>
          </TabPanel>
          <TabPanel value="1">
            <div class="px-6">
              <p class="text-sm text-neutral-500">
                Pressione <span class="font-bold">cmd</span> ou
                <span class="font-bold">ctrl + z</span> para voltar a versão anterior ou clique
                visualizar uma das versões anteriores e após confirmar aplique a versão desejada.
              </p>

              <div class="mt-10 flex flex-col gap-8 pb-10">
                <div
                  class="flex items-center"
                  v-for="(version, index) in planogramVersions"
                  :key="version.id"
                >
                  <div class="relative">
                    <img class="w-10 h-10" :src="AppTrade" alt="" />
                    <div
                      class="absolute z-50 align-x-center-absolute w-[1px] h-[32px] top-full bg-neutral-300"
                    ></div>
                  </div>

                  <div class="ml-4">
                    <div class="text-xs text-neutral-500">
                      {{ DateTimeHelpers.isoToLocateDateTimeString2(version.created_at) }}
                    </div>
                    <div class="text-sm">
                      Planograma Versão {{ (planogramVersions?.length || 0) - index }}
                    </div>
                  </div>

                  <Button
                    v-if="version.id === versionId"
                    class="!h-3 !px-5 ml-auto !text-sm history-button"
                    rounded
                    label="Aplicar"
                    @click="handleSavePlanogram"
                  />
                  <Button
                    v-else
                    class="!text-neutral-500 !h-3 !text-sm ml-auto history-button"
                    label="Visualizar"
                    link
                    @click="() => setVersionPoint(version.id)"
                  />
                </div>
              </div>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>
  </div>
</template>

<style lang="css">
.tab-phyisical-spaces .p-tab {
  width: 50%;
}
</style>
