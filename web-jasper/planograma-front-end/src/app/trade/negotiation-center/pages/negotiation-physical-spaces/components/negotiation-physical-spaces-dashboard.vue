<script setup lang="tsx">
import {
  AkSquare,
  CaRedo,
  CaUndo,
  FaRegCircle,
  FaRegSquareFull,
  FeTriangle,
  FlClipboardPaste,
  LaCutSolid,
  PrClone,
  PrSearchMinus,
  PrSearchPlus,
  PrTrash,
  TaCircleSquare
} from '@kalimahapps/vue-icons'
import { Canvas } from 'fabric'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVueToPrint } from 'vue-to-print'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { CanvasActions } from '@/app/trade-marketing/pages/dashboard/components/functions/canvas.-actions'
import {
  FloorPlanHooks,
  TradeHooks
} from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import TopSectionTrade from '@/core/components/top-section-trade.vue'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import NegotiationPhysicalSpacesCreatePlanModal from './negotiation-physical-spaces-create-plan-modal.vue'
import NegotiationPhysicalSpacesCreateTradeModal from './negotiation-physical-spaces-create-point-modal.vue'
import NegotiationPhysicalSpacesDeletePlan from './negotiation-physical-spaces-delete-plan.vue'
import NegotiationPhysicalSpacesDeletePoint from './negotiation-physical-spaces-delete-point.vue'
import NegotiationPhysicalSpacesDuplicateNegotiation from './negotiation-physical-spaces-duplicate-negotiation.vue'
import NegotiationPhysicalSpacesEditPointModal from './negotiation-physical-spaces-edit-point-modal.vue'
import NegotiationPhysicalSpacesRenamePlan from './negotiation-physical-spaces-rename-plan.vue'
import NegotiationPhysicalSpacesRenamePoint from './negotiation-physical-spaces-rename-point.vue'
import NegotiationPhysicalSpacesReplacePlan from './negotiation-physical-spaces-replace-plan.vue'
import NegotiationPhysicalSpacesCreateNegotiation from './negotiations/manage-trade-negotiations.vue'

const canvasRef = ref()
const canvas = ref<Canvas>()
const router = useRouter()
const route = useRoute()
const { data: me } = useGetMe()
const storeId = computed(() => {
  const queries = route.query.storeId as string

  return Number(queries)
})
const floorPlanId = computed(() => {
  const queries = route.query.floorId as string

  return Number(queries)
})
const floor = computed(() => {
  const queries = route.query.floor as string

  return Number(queries)
})

const { data: floorPlan } = FloorPlanHooks.useGetFloorPlanByStore(storeId)
const { mutateAsync: deleteFloorPlan } = FloorPlanHooks.useDeleteFloorPlan()
const indexPaginator = ref()

onMounted(() => {
  indexPaginator.value = floor.value - 1
})

const url = ref()
const floorName = ref()
watch(floorPlan, () => {
  addFloorPlanSettings()
})

const {
  createPointModal,
  createTradeSettings,
  createNegotiationModal,
  renamePlanModal,
  replacePlanModal,
  renamePointModal,
  createPlanModal,
  editPointModal,
  deletePointModal,
  deletePlanModal,
  tabValue
} = storeToRefs(useNegotiationPhysicalSpacesModals())

const height = ref(0)
const width = ref(0)

const contextMenuPlan = ref()
const itemsContextMenuPlan = ref([
  {
    label: 'Adicionar Nova Planta',
    icon: 'pi pi-plus-circle',
    command: () => (createPlanModal.value = true)
  },
  {
    label: 'Substituir Planta',
    icon: 'pi pi-replay',
    command: () => (replacePlanModal.value = true)
  },
  {
    label: 'Renomear Planta',
    icon: 'pi pi-pencil',
    command: () => (renamePlanModal.value = true)
  },
  {
    label: 'Remover Planta',
    icon: 'pi pi-minus-circle',
    command: async () => {
      deletePlanModal.value = true
    }
  },
  {
    label: 'Imprimir Planta',
    icon: 'pi pi-print',
    command: () => {
      print()
    }
  },

  {
    label: 'Colar',
    icon: 'pi pi-clipboard',
    command: () => paste(floorPlanId.value, storeId.value)
  }
])
function toggle(event: Event) {
  contextMenuPlan.value.show(event)
}

const menu = ref()
const items = ref([
  {
    label: 'Criar uma Negociação',
    icon: 'pi pi-plus-circle',
    command: () => (createNegotiationModal.value = true)
  },
  {
    label: 'Visualizar Últimas Negociações',
    icon: 'pi pi-history',
    command: () => {
      createNegotiationModal.value = true
      tabValue.value = '1'
    }
  },
  {
    label: 'Copiar',
    icon: 'pi pi-clone',
    command: () => copy()
  },
  {
    label: 'Recortar',
    icon: 'pi pi-copy',
    command: () => clip()
  },
  {
    label: 'Excluir Módulo',
    icon: 'pi pi-trash',
    command: () => {
      deletePointModal.value = true
    }
  },
  {
    label: 'Editar Categoria ou Classificação',
    icon: 'pi pi-pencil',
    command: () => {
      editPointModal.value = true
    }
  },
  {
    label: 'Renomear Módulo',
    icon: 'pi pi-pencil',
    command: () => (renamePointModal.value = true)
  },
  {
    label: 'Zoom',
    icon: 'pi pi-search-plus',
    command: () => {
      ZoomPlus()
    }
  },
  {
    label: 'Imprimir Planta',
    icon: 'pi pi-print',
    command: () => {
      print()
    }
  }
])

onMounted(() => {
  window.addEventListener('keydown', handleKeyShortcuts)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyShortcuts)
})

function handleCopy() {
  copy()
}

function handlePaste() {
  paste(floorPlanId.value, storeId.value)
}

function handleCut() {
  clip()
}

function handleUndo() {
  undo()
}

function handleDelete() {
  deletePointModal.value = true
}

function handleKeyShortcuts(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  if (!key) return
  if (e.ctrlKey && key === 'c') {
    e.preventDefault()
    handleCopy()
  }

  if (e.ctrlKey && key === 'v') {
    e.preventDefault()
    handlePaste()
  }

  if (e.ctrlKey && key === 'x') {
    e.preventDefault()
    handleCut()
  }

  if (e.ctrlKey && key === 'z') {
    e.preventDefault()
    handleUndo()
  }

  if (e.key === 'Delete') {
    e.preventDefault()
    handleDelete()
  }
}

onMounted(() => {
  if (!canvasRef.value || canvas.value) return
  const canvasContainer = document.getElementById('canvasDimensions')
  height.value = canvasContainer?.clientHeight || 0
  width.value = canvasContainer?.clientWidth || 0

  const initCanvas = new Canvas(canvasRef.value, {
    width: width.value,
    height: height.value,
    selection: true
  })

  initCanvas.renderAll()

  canvas.value = initCanvas

  let isDragging = false
  let lastPosX: any, lastPosY: any

  canvas.value.on('mouse:down', (opt) => {
    if (!canvas.value) return

    if (!canvas.value.getActiveObject()) {
      isDragging = true
      const pointer = opt.e as MouseEvent
      lastPosX = pointer.clientX
      lastPosY = pointer.clientY
      canvas.value.selection = false
    }
  })

  canvas.value.on('mouse:move', (opt) => {
    if (!canvas.value) return
    if (!isDragging) return
    if (!canvas.value.getActiveObject()) {
      const e = opt.e as MouseEvent
      const vpt = canvas.value.viewportTransform

      vpt[4] += e.clientX - lastPosX
      vpt[5] += e.clientY - lastPosY

      canvas.value.setViewportTransform(vpt)

      lastPosX = e.clientX
      lastPosY = e.clientY
    }
  })

  canvas.value.on('mouse:up', () => {
    if (!canvas.value) return
    if (!canvas.value.getActiveObject()) {
      isDragging = false
      canvas.value.selection = true
    }
  })
})

async function handleDeletePlan() {
  await deleteFloorPlan(floorPlanId.value)

  indexPaginator.value = 0
}

const params = computed(() => {
  const storeId = Number(route.query.storeId)

  return storeId
})

const { data: getTrade } = TradeHooks.useGetTrade(params)
const { mutateAsync: updateTrade } = TradeHooks.useUpdateTrade()
const { mutateAsync: deleteTrade } = TradeHooks.useDeleteTrade()
const { mutateAsync: createTrade } = TradeHooks.useCreateTrade()
const {
  clip,
  copy,
  deleteObj,
  createObject,
  paste,
  addImage,
  removeBackground,
  undo,
  redo,
  undoRef,
  redoRef
} = CanvasActions(canvas, updateTrade, deleteTrade, createTrade, menu, getTrade)

const paginate = computed(() => {
  return false
})

const { data: floorPlans } = FloorPlanHooks.useGetFloorPlansByStore(
  computed(() => ({ paginate: paginate.value }))
)

watch(floorPlans, () => {
  if (!floorPlans.value?.data) return

  storeOptions.value = floorPlans.value?.data.map(({ store, store_id, floor }) => {
    return { storeId: store_id, store, floorId: floor[0]?.id }
  })
})

const storeOptions = ref<{ storeId: number; store: string; floorId: number }[]>()
const selectedStore = ref<number>()

watch(selectedStore, () => {
  if (!storeOptions.value) return
  const storeInformations = storeOptions.value.find(({ storeId }) => {
    return storeId === selectedStore.value
  })

  if (!storeInformations) return

  router.push({
    path: '/trade/negociacao-de-espacos-fisicos/criar-planta',
    query: {
      floor: 1,
      floorId: storeInformations.floorId,
      store: storeInformations.store,
      userId: me.value?.id,
      storeId: storeInformations.storeId
    }
  })
  indexPaginator.value = 0
})

onMounted(() => {
  selectedStore.value = Number(storeId.value)
})

const figures = ref()
const openFiguresItems = (event: Event) => {
  figures.value.toggle(event)
}

watch(getTrade, () => {
  canvas.value?.getObjects().forEach((obj: any) => {
    canvas.value?.remove(obj)
  })

  getTrade.value?.map((tradePoint) => {
    const { shape, floor, key_id, category, text, deleted_at } = tradePoint

    if (floor?.id !== floorPlanId?.value || deleted_at !== null) return

    let textDraft = ''
    if (visualization.value === 'Chave' && key_id) {
      textDraft = key_id
    } else if (visualization.value === 'Categoria' && category) {
      textDraft = category
    } else if (visualization.value === 'Nome' && text) {
      textDraft = text
    }

    createObject(shape, { ...tradePoint, text: textDraft })
  })
})

function handleCreateTrade(shape: string) {
  createPointModal.value = true
  createTradeSettings.value.shape = shape
}

const visualizationOptions = ['Nome', 'Chave', 'Categoria']
const visualization = ref('Nome')

watch(
  [visualization, indexPaginator],
  () => {
    canvas.value?.getObjects().forEach((obj) => {
      canvas.value?.remove(obj)
    })

    getTrade.value?.map((trade) => {
      const { shape, text, key_id, category, floor: floorTrade, deleted_at } = trade

      if (floorTrade?.id !== floorPlan.value?.data[indexPaginator.value]?.id || deleted_at !== null)
        return

      let textDraft = ''
      if (visualization.value === 'Chave' && key_id) {
        textDraft = key_id
      } else if (visualization.value === 'Categoria' && category) {
        textDraft = category
      } else if (visualization.value === 'Nome' && text) {
        textDraft = text
      }

      createObject(shape, { ...trade, text: textDraft })
    })
  },
  { immediate: true }
)

watch(indexPaginator, () => {
  addFloorPlanSettings()
  undoRef.value = []
  redoRef.value = []
})

function addFloorPlanSettings() {
  const queries = route.query

  if (floorPlan.value?.data.length === 0) {
    router.push('/trade/negociacao-de-espacos-fisicos')
    return
  }

  router.push({
    query: {
      ...queries,
      floorId: floorPlan.value?.data[indexPaginator.value].id,
      floor: indexPaginator.value + 1,
      storeId: selectedStore.value
    }
  })

  const imageUrl = floorPlan.value?.data[indexPaginator.value]?.image_url_full
  floorName.value = floorPlan.value?.data[indexPaginator.value]?.name
  url.value = `${imageUrl}`

  if (!imageUrl) {
    removeBackground()
    return
  }
  addImage(url.value)
}

const colorLegend = [
  { text: 'Amarelo (Ponto Disponível)', color: 'bg-warning-300' },
  { text: 'Vermelho (Execução Pendente)', color: 'bg-danger-500' },
  { text: 'Verde (Executado)', color: 'bg-success-400' }
]

const ZoomPlus = () => {
  const current = canvas.value?.getZoom() || 1
  canvas.value?.setZoom(current + 0.1)
}

const ZoomLess = () => {
  const current = canvas.value?.getZoom() || 1
  const newZoom = Math.max(current - 0.1, 0.1)
  canvas.value?.setZoom(newZoom)
}

const printRef = ref<HTMLElement | null>(null)

const { handlePrint } = useVueToPrint({
  content: () => {
    if (!printRef.value) {
      throw new Error('printRef is null')
    }
    return printRef.value
  },
  documentTitle: 'Planta Baixa'
})

const print = () => {
  handlePrint()
}
</script>

<template>
  <Button
    link
    label="Voltar"
    icon="pi pi-arrow-left"
    @click="() => router.push('/trade/negociacao-de-espacos-fisicos')"
  />

  <div class="flex items-end">
    <TopSectionTrade v-if="floorName" :title="floorName" subtitle="Negociação de Espaços Físicos" />

    <div class="mb-8">
      <Select
        v-model="selectedStore"
        :options="storeOptions"
        option-value="storeId"
        option-label="store"
      />
    </div>
  </div>

  <div
    class="w-full h-fit bg-neutral-50 flex items-center justify-center flex-col text-black rounded-xl"
  >
    <div
      class="w-full flex flex-col items-center justify-between px-8 py-10 overflow-auto lg:flex-row"
    >
      <div
        class="border border-neutral-200 flex px-4 rounded-lg w-full lg:justify-center lg:items-center lg:min-w-[160px] lg:max-w-[200px] py-2"
      >
        {{ floorName }} - {{ floor }}º
      </div>

      <Divider layout="vertical" />

      <div
        class="flex items-center gap-2 border border-neutral-200 px-4 py-2 rounded-lg w-full lg:min-w-[160px] lg:max-w-[200px]"
      >
        <i class="pi pi-bars" />
        <p>Menu</p>
      </div>

      <Divider layout="vertical" />

      <div class="flex gap-5 w-full justify-between flex-wrap">
        <button @click="openFiguresItems">
          <TaCircleSquare class="w-6 h-6" />
        </button>
        <Popover ref="figures">
          <div class="flex flex-col gap-2 px-2">
            <Button unstyled @click="() => handleCreateTrade('square')">
              <template #default>
                <div class="flex items-center gap-2">
                  <FaRegSquareFull class="w-4 h-4" />
                  <p>Quadrado</p>
                </div>
              </template></Button
            >

            <Button unstyled @click="() => handleCreateTrade('rectangle')">
              <template #default>
                <div class="flex items-center gap-2">
                  <AkSquare class="w-5 h-5" />
                  <p>Retângulo</p>
                </div>
              </template></Button
            >

            <Button unstyled @click="() => handleCreateTrade('circle')">
              <template #default>
                <div class="flex items-center gap-2">
                  <FaRegCircle class="w-[18px] h-[18px]" />
                  <p>Elipse</p>
                </div>
              </template></Button
            >

            <Button unstyled @click="() => handleCreateTrade('triangle')">
              <template #default>
                <div class="flex items-center gap-2">
                  <FeTriangle class="w-5 h-5" />
                  <p>Triângulo</p>
                </div>
              </template></Button
            >
          </div>
        </Popover>
        <button @click="clip" v-tooltip.bottom.top="'Recortar'">
          <LaCutSolid class="w-6 h-6" />
        </button>

        <button @click="copy" v-tooltip.bottom.top="'Copiar'">
          <PrClone class="w-6 h-6" />
        </button>

        <button @click="() => paste(floorPlanId, storeId)" v-tooltip.bottom.top="'Colar'">
          <FlClipboardPaste class="w-6 h-6" />
        </button>

        <button @click="deletePointModal = true" v-tooltip.bottom.top="'Deletar ponto'">
          <PrTrash class="w-6 h-6" />
        </button>

        <button @click="ZoomPlus" v-tooltip.bottom.top="'Zoom +'">
          <PrSearchPlus class="w-6 h-6" />
        </button>

        <p>{{ canvas?.getZoom().toFixed(1) }}</p>

        <button @click="ZoomLess" v-tooltip.bottom.top="'Zoom -'">
          <PrSearchMinus class="w-6 h-6" />
        </button>

        <Button
          @click="undo"
          unstyled
          :disabled="undoRef.length === 0"
          class="disabled:opacity-50"
          v-tooltip.bottom="'Desfazer'"
        >
          <CaUndo class="w-6 h-6 disabled:opacity-50" />
        </Button>

        <Button
          @click="redo"
          unstyled
          :disabled="redoRef.length === 0"
          class="disabled:opacity-50"
          v-tooltip.bottom="'Refazer'"
        >
          <CaRedo class="w-6 h-6" />
        </Button>
      </div>

      <Divider layout="vertical" />
      <Select
        class="w-full lg:max-w-[200px]"
        v-model="visualization"
        :options="visualizationOptions"
      />
    </div>
    <div
      id="canvasDimensions"
      ref="printRef"
      class="w-full h-[110dvh] overflow-auto"
      @contextmenu="toggle"
    >
      <canvas ref="canvasRef" class="border-2 border-neutral-900" />
    </div>

    <div class="flex flex-col w-full justify-center gap-4 mt-5 mb-2 lg:flex-row">
      <div class="flex items-center gap-1" v-for="{ color, text } in colorLegend" :key="color">
        <span class="flex min-w-5 min-h-5 rounded-full" :class="color" /> {{ text }}
      </div>
    </div>

    <Paginator
      :total-records="floorPlan?.data.length"
      :rows="1"
      v-on:page="
        (pageState) => {
          const queries = route.query
          router.push({
            query: {
              ...queries,
              floor: pageState.page + 1,
              floorId: floorPlan?.data[pageState.page].id
            }
          })
        }
      "
      v-model:first="indexPaginator"
    />
  </div>

  <NegotiationPhysicalSpacesCreatePlanModal />
  <NegotiationPhysicalSpacesRenamePlan />
  <NegotiationPhysicalSpacesDeletePlan :delete-plan="handleDeletePlan" />
  <NegotiationPhysicalSpacesReplacePlan />

  <NegotiationPhysicalSpacesDuplicateNegotiation />
  <NegotiationPhysicalSpacesCreateNegotiation />

  <NegotiationPhysicalSpacesRenamePoint />
  <NegotiationPhysicalSpacesEditPointModal />
  <NegotiationPhysicalSpacesCreateTradeModal v-model:canvas="canvas" />
  <NegotiationPhysicalSpacesDeletePoint :delete-point="deleteObj" />

  <ConfirmDialog class="confirm-title">
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[480px] w-[480px] items-center mb-20">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>

  <ContextMenu ref="menu" :model="items" />
  <ContextMenu ref="contextMenuPlan" :model="itemsContextMenuPlan" />
</template>

<style lang="css">
.confirm-title .p-dialog-title {
  font-size: 16px;
}

@media print {
  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100%;
    height: 100%;
  }

  #canvasDimensions {
    height: auto !important;
    overflow: visible !important;
  }

  canvas {
    display: block;
    width: 100% !important;
    height: auto !important;
    border: none !important;
  }
}
</style>
