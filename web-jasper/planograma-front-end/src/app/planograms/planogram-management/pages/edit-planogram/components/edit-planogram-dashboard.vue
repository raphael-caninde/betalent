<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { reactive, ref, watch } from 'vue'

import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import { useContextMenuActions } from '@/core/components/gondola/gondola-component/context-menu-actions'
import AddNewModule from '@/core/components/news/create-or-edit-planogram/add-new-module.vue'
import AddProduct from '@/core/components/news/create-or-edit-planogram/add-product.vue'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'

import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'
import EditPlanogramEditProduct from '../../create-planogram/components/create-planogram-edit-product.vue'
import EditPlanogramHistory from '../../create-planogram/components/create-planogram-history.vue'
import EditPlanogramProducts from '../../create-planogram/components/create-planogram-products.vue'
import CreatePlanogramSideMenu from '../../create-planogram/components/create-planogram-side-menu.vue'
import CreatePlanogramTable from '../../create-planogram/components/create-planogram-table.vue'
import EditPlanogramFileAttachment from './edit-planogram-file-attachment.vue'
import EditPlanogramMarketStructure from './edit-planogram-market-structure.vue'

const { createdGondola, createdStructure, fixtureType, isLoading, planogramSchedule } =
  storeToRefs(useCreateGondolaStore())

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const {
  countProductsQuantity,
  formatSavePlanogramBody,
  initializePlanogram,
  updateScreenWhenChangePlanogram
} = useCreatePlanogramActions()

const { dashboardContextMenu } = useContextMenuActions()

const { items, menu, openMenu: onImageRightClick } = dashboardContextMenu(fixtureType)

countProductsQuantity()

updateScreenWhenChangePlanogram()

initializePlanogram()

watch(planogramSchedule, () => {
  if (planogramSchedule) {
    planogramSchedule.value = null
  }
})

const options = reactive({
  showMarketStructure: true,
  showFileAttachment: false,
  showHistory: false
})

const { useSavePlanogram } = CreateOrEditPlanogramFactory()

const { mutateAsync: savePlanogram } = useSavePlanogram()

async function handleSavePlanogram() {
  const savePlanogramBody = formatSavePlanogramBody()

  if (!savePlanogramBody) return

  await savePlanogram(savePlanogramBody)
}

const tableIsVisible = ref(true)

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(fixtureType)
</script>

<template>
  <div class="w-full flex gap-8 justify-between">
    <div class="w-[0%] flex-1 dashboard-height h-fit">
      <EditPlanogramMarketStructure />
      <EditPlanogramFileAttachment
        v-show="options.showFileAttachment"
        v-model:show-file-attachment="options.showFileAttachment"
      />

      <div class="bg-neutral-50 dark:bg-neutral-950 mt-8 rounded-xl">
        <div class="px-10 pt-10 pb-5 flex w-full">
          <div class="flex gap-2 px-4">
            <p>Zoom</p>
            <ToggleSwitch v-model="isZoomActive" />
          </div>

          <div class="flex gap-2 px-4">
            <p>Mostrar Listagem</p>
            <ToggleSwitch v-model="tableIsVisible" />
          </div>
        </div>

        <div
          class="flex px-10 overflow-x-auto h-fit pt-5 pb-20 workspace view-planogram"
          @contextmenu="(e) => onImageRightClick(e)"
          data-contextmenu-id="workspace"
        >
          <div v-if="!isLoading" class="w-fit h-fit mx-auto" data-contextmenu-id="workspace">
            <KeepAlive :include="keepAliveInclude">
              <component
                :is="CurrentComponent"
                :isCreation="true"
                v-model:created-gondola="createdGondola"
                v-model:created-structure="createdStructure"
                class="transform max-md:scale-75 max-md:mx-0 gondola"
              />
            </KeepAlive>
          </div>
          <div class="w-full h-full" v-else>
            <AppLoading class="!w-[200px] !h-[200px]" />
          </div>
        </div>
      </div>
    </div>

    <CreatePlanogramSideMenu class="max-w-[260px] hidden lg:block" />
  </div>

  <EditPlanogramProducts />

  <CreatePlanogramTable v-if="tableIsVisible" />

  <Transition name="filter">
    <EditPlanogramHistory v-if="options.showHistory" v-model:is-visible="options.showHistory" />
  </Transition>

  <AddProduct />
  <EditPlanogramEditProduct />

  <BottomBar>
    <Button class="!w-[180px] !rounded-full !h-12 ml-auto" @click="handleSavePlanogram"
      >Salvar</Button
    >
  </BottomBar>

  <ContextMenu ref="menu" :model="items">
    <template #itemicon="item">
      <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />

      <component v-else :is="item.item.icon" />
    </template>
  </ContextMenu>

  <AddNewModule />
</template>

<style>
.kanban-enter-active,
.kanban-leave-active {
  transition: all 500ms ease;
}

.kanban-enter-from,
.kanban-leave-to {
  transform: translateX(100%);
}
</style>
