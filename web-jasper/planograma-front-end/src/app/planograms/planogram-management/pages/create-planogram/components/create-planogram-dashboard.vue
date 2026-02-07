<script setup lang="tsx">
import { CaRedo, CaUndo } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { onBeforeUnmount, reactive, ref } from 'vue'

import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import DialogExclamation from '@/core/components/dialogs/dialog-exclamation.vue'
import { useContextMenuActions } from '@/core/components/gondola/gondola-component/context-menu-actions'
import AddNewModule from '@/core/components/news/create-or-edit-planogram/add-new-module.vue'
import AddProduct from '@/core/components/news/create-or-edit-planogram/add-product.vue'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import IsPlanogramScheduledAlert from '@/core/components/news/create-or-edit-planogram/is-planogram-scheduled-alert.vue'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { PlanogramHistoryHooks } from '@/core/infra/service/planogram-history-service'
import useResetCreateGondolaStore from '@/core/model/hooks/use-reset-create-gondola-store'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'

import { FormatDateInput } from '../../../model/hooks/format-date-input'
import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'
import CreatePlanogramEditProduct from './create-planogram-edit-product.vue'
import CreatePlanogramFileAttachment from './create-planogram-file-attachment.vue'
import CreatePlanogramHistory from './create-planogram-history.vue'
import CreatePlanogramKanban from './create-planogram-kanban.vue'
import CreatePlanogramMarketStructure from './create-planogram-market-structure.vue'
import CreatePlanogramProducts from './create-planogram-products.vue'
import CreatePlanogramSavePlanogram from './create-planogram-save-planogram.vue'
import CreatePlanogramSideMenu from './create-planogram-side-menu.vue'
import CreatePlanogramTable from './create-planogram-table.vue'

const { isZoomActive, isHistoryVisible } = storeToRefs(useGondolaVisualizationStore())

const {
  createdGondola,
  createdStructure,
  fixtureType,
  selectedOptions,
  updatePlanogram,
  saveToStoresModal,

  planogramSchedule,
  isLoading,
  undoGondola,
  redoGondola,
  activateOptions,
  onlyView
} = storeToRefs(useCreateGondolaStore())

const {
  countProductsQuantity,
  isPlanogramScheduled,
  updateScreenWhenChangePlanogram,
  formatSavePlanogramBody,
  undoPlanogram: undo,
  usePutCreatePlanogram,
  redoPlanogram: redo,
  initializePlanogram,
  handlePlanogramStatus
} = useCreatePlanogramActions()

const { dashboardContextMenu } = useContextMenuActions()

const { items, menu, openMenu } = dashboardContextMenu(fixtureType)

countProductsQuantity()

isPlanogramScheduled()

updateScreenWhenChangePlanogram()

handlePlanogramStatus()

initializePlanogram()

const options = reactive({
  showMarketStructure: true,
  showFileAttachment: false
})

const { mutateAsync: savePlanogramHistory } = PlanogramHistoryHooks.useSavePlanogramHistory()

const { useDeactivatePlanogram } = CreateOrEditPlanogramFactory()

const { mutateAsync: deactivatePlanogram } = useDeactivatePlanogram()

const { putCreatedPlanogram } = usePutCreatePlanogram()

const tableIsVisible = ref(true)

const { success: successToast } = useWebjasperToast()

async function handleSaveHistory() {
  const savePlanogramBodyHistory = formatSavePlanogramBody(true)

  await savePlanogramHistory(savePlanogramBodyHistory, {
    onSuccess: () => {
      successToast('Planograma salvo no histórico com sucesso!')
    }
  })
}

async function handleCancelPlanogramSchedule() {
  if (
    !selectedOptions.value.planogramId ||
    !selectedOptions.value.storeId ||
    !selectedOptions.value.companyId
  )
    return
  await deactivatePlanogram({
    planogramId: selectedOptions.value.planogramId,
    tenantId: selectedOptions.value.companyId,
    storeId: selectedOptions.value.storeId
  })
  putCreatedPlanogram()
}

onBeforeUnmount(() => {
  useResetCreateGondolaStore()
})

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(fixtureType)

const updatePlanogramDialog = ref(false)

function handleActiveUpdatePlanogram() {
  updatePlanogram.value = true
  updatePlanogramDialog.value = false
}
</script>

<template>
  <div class="w-full flex flex-col gap-8 justify-between">
    <div class="w-full flex gap-8 justify-between">
      <div class="w-[0%] flex-1 dashboard-height h-fit">
        <CreatePlanogramMarketStructure />
        <CreatePlanogramFileAttachment
          v-show="options.showFileAttachment"
          v-model:show-file-attachment="options.showFileAttachment"
        />

        <div class="bg-neutral-50 dark:bg-neutral-950 mt-4 rounded-xl gondola-area">
          <div class="px-10 pt-10 pb-5 flex items-center w-full">
            <div class="flex gap-2 px-4">
              <p>Zoom</p>
              <ToggleSwitch v-model="isZoomActive" />
            </div>

            |

            <div class="flex gap-2 px-4">
              <p>Mostrar Listagem</p>
              <ToggleSwitch v-model="tableIsVisible" />
            </div>

            <div class="flex gap-2 px-4">
              <p>Atualizar automaticamente</p>
              <ToggleSwitch
                @click="
                  () => {
                    if (updatePlanogram) {
                      updatePlanogram = false
                      return
                    }
                    updatePlanogramDialog = true
                  }
                "
                :modelValue="updatePlanogram"
              />
            </div>

            |

            <div class="px-4">
              <Button
                :disabled="undoGondola.length === 1"
                class="disabled:opacity-50"
                unstyled
                @click="undo"
                ><CaUndo class="w-6 h-6"
              /></Button>
              <Button
                class="disabled:opacity-50"
                :disabled="redoGondola.length === 0"
                unstyled
                @click="redo"
                ><CaRedo class="w-6 h-6"
              /></Button>
            </div>

            |

            <div class="flex px-4">
              <Button
                icon="pi pi-save"
                label="Salvar"
                class="!bg-transparent text-light-dark !border-none !py-0 disabled:!opacity-30 disabled:!cursor-not-allowed"
                :disabled="
                  selectedOptions?.planogramId !== undefined && selectedOptions.planogramId < 0
                "
                @click="handleSaveHistory"
              />
            </div>
          </div>
          <div
            class="bg-neutral-50 dark:bg-neutral-950 w-full mt-4 overflow-x-auto rounded-xl h-fit pt-10 pb-20 px-10 flex flex-col !items-end workspace view-planogram relative"
            :class="[onlyView && 'pointer-events-none']"
            @contextmenu="openMenu"
            data-contextmenu-id="workspace"
          >
            <div
              v-if="!isLoading"
              class="w-full h-fit px-10 max-md:pb-0 max-md:px-0"
              data-contextmenu-id="workspace"
            >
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

    <CreatePlanogramProducts />

    <div
      v-if="onlyView"
      class="fixed bottom-32 align-x-center-fixed flex items-center gap-2 z-20 bg-black bg-opacity-50 py-4 px-8 rounded-lg text-white"
    >
      <i class="pi pi-eye" />
      Somente Visualização
    </div>

    <CreatePlanogramTable v-if="tableIsVisible" />
  </div>

  <Transition name="filter">
    <CreatePlanogramHistory v-if="isHistoryVisible" v-model:is-visible="isHistoryVisible" />
  </Transition>

  <AddProduct />
  <CreatePlanogramEditProduct />

  <CreatePlanogramKanban />

  <BottomBar>
    <div class="flex gap-8 items-center">
      <div class="flex gap-2" v-if="planogramSchedule">
        <p>Ativar dia</p>
      </div>
      <div class="flex flex-col gap-2 lg:flex-row" v-else>
        <p>Ativar Planograma</p>
        <ToggleSwitch v-model="activateOptions.activate" />
      </div>

      <div class="hidden items-center gap-2 lg:flex">
        <p v-if="!planogramSchedule">Agendar Liberação</p>
        <DatePicker
          :manualInput="true"
          showIcon
          fluid
          iconDisplay="input"
          placeholder="Selecione a data e hora"
          input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
          class="h-9"
          showButtonBar
          showTime
          hourFormat="24"
          v-model="activateOptions.date as Date"
          dateFormat="dd/mm/yy"
          @input="FormatDateInput($event, activateOptions)"
        />
      </div>
    </div>

    <Button
      v-if="!planogramSchedule"
      class="!w-[180px] !rounded-full !h-12"
      @click="saveToStoresModal = true"
      >Enviar</Button
    >

    <Button
      v-else
      class="!rounded-full !h-12 !bg-danger-400 !border-none"
      @click="handleCancelPlanogramSchedule"
      >Cancelar agendamento</Button
    >
  </BottomBar>

  <DialogExclamation
    v-model:visible="updatePlanogramDialog"
    header="Atenção! Deseja ativar a ação de atualizar o planograma automaticamente?"
    message="Essa ação inclui produtos novos automaticamente para inserir no planograma e retira produtos inativos. Caso você deseje, também pode desfazer essa açáo"
  >
    <Button
      @click="updatePlanogramDialog = false"
      label="Cancelar"
      severity="contrast"
      rounded
      class="!w-full !h-12"
    />

    <Button @click="handleActiveUpdatePlanogram" label="Ativar" rounded class="!w-full !h-12" />
  </DialogExclamation>

  <ContextMenu ref="menu" :model="items">
    <template #itemicon="item">
      <i v-if="typeof item.item.icon === 'string'" :class="`${item.item.icon}`" />

      <component v-else :is="item.item.icon" />
    </template>
  </ContextMenu>

  <AddNewModule />

  <CreatePlanogramSavePlanogram />

  <IsPlanogramScheduledAlert />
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
