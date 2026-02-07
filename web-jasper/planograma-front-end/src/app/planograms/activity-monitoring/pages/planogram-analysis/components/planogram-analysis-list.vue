<script setup lang="tsx">
import { computed, ref, watch } from 'vue'

import { useGetPlanogramAnalysis } from '@/app/planograms/activity-monitoring/model/hooks/use-get-planogram-analysis'
import type { PlanogramAnalysisSelectedOptions } from '@/app/planograms/activity-monitoring/model/models/planogram-analysis'
import GondolaDesktopComponent from '@/core/components/gondola/gondola-component/gondola-desktop-component.vue'
import StatusLabel from '@/core/components/status/status-label.vue'

import PlanogramAnalysisRequestReviewDialog from './planogram-analysis-request-review-dialog.vue'
import PlanogramAnalysisValidateDialog from './planogram-analysis-validate-dialog.vue'

const selectedOptions = defineModel<PlanogramAnalysisSelectedOptions>('selectedOptions')

const paramsPlanogramAnalisys = computed(() => {
  return { ...selectedOptions.value }
})

const { data: planogramAnalysis } = useGetPlanogramAnalysis(paramsPlanogramAnalisys)

watch(planogramAnalysis, () => {
  if (!planogramAnalysis.value) return
  progressBarValue.value = planogramAnalysis?.value?.analysisStatus.percentApproved
})

const progressBarValue = ref(0)

const tenantId = Number(localStorage.getItem('tenantId'))

const validatePlanogramVisible = ref(false)
const requestReviewVisible = ref(false)
const params = ref({ planogramId: 0, storeId: 0, tenantId: 0 })
const planogramsInformations = ref({
  storeName: '',
  tenantName: '',
  support: '',
  status: '',
  approvedBy: ''
})

function openValidatePlanogram(planogramId: number, storeId: number, planogram: any) {
  validatePlanogramVisible.value = true
  params.value = {
    planogramId,
    storeId,
    tenantId
  }
  planogramsInformations.value = {
    storeName: planogram.storeName,
    tenantName: planogram.tenantName,
    support: planogram.supportName,
    status: planogram.analysisStatus,
    approvedBy: planogram.analysisWebjasperUserBy
  }
}
</script>

<template>
  <div class="my-8">
    <p class="mb-4">Planogramas aprovados</p>
    <div class="grid grid-cols-[97%_10%] gap-x-2">
      <ProgressBar :value="progressBarValue">{{
        planogramAnalysis?.analysisStatus.status.approved
      }}</ProgressBar>
      <span
        >{{ planogramAnalysis?.analysisStatus.status.approved }}/{{
          planogramAnalysis?.analysisStatus.total
        }}</span
      >
    </div>
  </div>

  <div class="flex flex-wrap justify-between gap-5">
    <div
      v-for="(planogram, index) in planogramAnalysis?.planograms"
      :key="index"
      class="bg-neutral-950 w-[32%] overflow-auto p-5 py-8 pb-14 rounded-xl"
      @click="() => openValidatePlanogram(planogram.planogramId, planogram.storeId, planogram)"
    >
      <StatusLabel v-model:status="planogram.analysisStatus" />

      <GondolaDesktopComponent
        ref="componentRef"
        :clickOnProducts="() => {}"
        v-model:gondulas="planogram.gondola"
        class="trasnform max-md:scale-75 max-md:mx-0 gondola mt-4"
      />
    </div>
  </div>

  <PlanogramAnalysisValidateDialog
    v-model:validate-planogram-visible="validatePlanogramVisible"
    v-model:request-review-visible="requestReviewVisible"
    v-model:approve-planogram-params="params"
    v-model:planograms-informations="planogramsInformations"
  />

  <PlanogramAnalysisRequestReviewDialog
    v-model:validate-planogram-visible="validatePlanogramVisible"
    v-model:request-review-visible="requestReviewVisible"
    v-model:review-planogram-params="params"
  />
</template>
