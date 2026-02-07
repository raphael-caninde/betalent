<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useFixtureComponent } from '@/app/planograms/planogram-management/model/hooks/use-get-fixture-component'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

export interface RejectedPlanogramParams {
  companyId?: number
  planogramId?: number
  storeId?: number
  title?: string
  message?: string
}

const router = useRouter()

const { isTenant } = useVerifyUserGroup()
const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const validatePlanogramVisible = defineModel<boolean>('validatePlanogramVisible')
const rejectedPlanogramParams = defineModel<RejectedPlanogramParams>('rejectedPlanogramParams')

const params = computed(() => {
  return {
    companyId: rejectedPlanogramParams.value?.companyId,
    planogramId: rejectedPlanogramParams.value?.planogramId
  }
})
const { data: gondulas } = useGetPlanogramsMount(params)

function handleEditPlanogram() {
  if (!rejectedPlanogramParams.value) return
  const { companyId, planogramId, storeId } = rejectedPlanogramParams.value

  router.push(
    `/planogramas/criar?companyId=${companyId}&planogramId=${planogramId}&storeId=${storeId}`
  )

  rejectedPlanogramParams.value = {
    companyId: undefined,
    planogramId: undefined,
    storeId: undefined,
    title: undefined,
    message: undefined
  }
  validatePlanogramVisible.value = false
}

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)
</script>

<template>
  <Dialog
    v-model:visible="validatePlanogramVisible"
    :header="rejectedPlanogramParams?.title"
    modal
    class="!max-h-[95dvh] xl: w-[90dvw]"
  >
    <template #default>
      <div>
        <div class="flex flex-col mb-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <div class="flex gap-2 max-lg:hidden">
            <p>Zoom</p>
            <ToggleSwitch v-model="isZoomActive" />
          </div>

          <div class="flex gap-2 lg:hidden">
            <p>Zoom</p>
            <ToggleSwitch v-model="isZoomActive" />
          </div>
        </div>

        <div
          class="flex h-fit overflow-x-auto overflow-y-hidden pb-12 max-md:pb-0 max-md:px-0 view-planogram"
        >
          <KeepAlive :include="keepAliveInclude">
            <CurrentComponent v-model:gondulas="gondulas" :activeZoom="isZoomActive" />
          </KeepAlive>
        </div>

        <div class="w-full flex items-center justify-center gap-2 mt-8 lg:mt-16">
          {{ rejectedPlanogramParams?.message }}
        </div>
        <div class="w-full flex mt-5">
          <Button
            class="mx-auto"
            label="Editar Planograma"
            rounded
            @click="handleEditPlanogram"
            v-if="!isTenant"
          />
        </div>
      </div>
    </template>
  </Dialog>
</template>
