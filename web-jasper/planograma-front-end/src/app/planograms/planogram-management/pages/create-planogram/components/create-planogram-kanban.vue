<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'

import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import ChevronUpIcon from '@/core/components/icons/chevron-up-icon.vue'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import { useAppSideMenuStore } from '@/core/stores/app-side-menu-store'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

const appSideMenuStore = useAppSideMenuStore()

const { usePutGeneratedPlanogram } = useCreatePlanogramActions()

const { kanban, parameters, marketIsGenerated } = storeToRefs(useCreateGondolaStore())
const { putGeneratedPlanogram } = usePutGeneratedPlanogram()

const kanbanVisible = ref(false)

const minFrontsOptions = [
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 }
]

const shelfForBoxesOptions = [
  { label: '0', value: 0 },
  { label: '1', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 }
]

const shelfInvasionOptions = [
  { label: '60%', value: 0.6 },
  { label: '70%', value: 0.7 },
  { label: '80%', value: 0.8 },
  { label: '90%', value: 0.9 },
  { label: '100%', value: 1 }
]

const strategyOptions = [
  { label: 'Quantidade', value: 'quantity' },
  { label: 'Valor', value: 'total' },
  { label: 'Margem', value: 'margin' },
  { label: 'Ponderado', value: 'avarege' }
]

const visualOrganization = [
  { label: 'Horizontal', value: 'horizontal' },
  { label: 'Vertical', value: 'vertical' }
]

function startDrag(event: DragEvent, index: number) {
  if ((event.target as HTMLElement).closest('.kanban-item')) return
  event.dataTransfer!.dropEffect = 'move'
  event.dataTransfer!.effectAllowed = 'move'

  const option = JSON.stringify(kanban.value[index])
  const indexStringify = JSON.stringify(index)

  event.dataTransfer?.setData('option', option)
  event.dataTransfer?.setData('indexStringify', indexStringify)
}

const onDrop = (event: DragEvent) => {
  const optionStringify = event.dataTransfer!.getData('option')
  const indexStringify = event.dataTransfer!.getData('indexStringify')

  if (!optionStringify || !indexStringify) return

  const option = JSON.parse(optionStringify)
  const index = JSON.parse(indexStringify)

  const dropTarget = (event.target as HTMLElement).closest('.kanban-option')

  if (dropTarget) {
    const dropTargetIndex = Array.from(dropTarget.parentElement!.children).indexOf(dropTarget)
    kanban.value.splice(index, 1)
    kanban.value.splice(dropTargetIndex, 0, option)
  }

  if (marketIsGenerated.value) {
    putGeneratedPlanogram()
  }
}

function startDrag2(event: DragEvent, index: number, indexItem: number) {
  event.dataTransfer!.dropEffect = 'move'
  event.dataTransfer!.effectAllowed = 'move'

  const option = JSON.stringify(kanban.value[index].itens[indexItem])
  const indexStringify = JSON.stringify(index)
  const indexItemStringify = JSON.stringify(indexItem)

  event.dataTransfer?.setData('value', option)
  event.dataTransfer?.setData('indexStringify', indexStringify)
  event.dataTransfer?.setData('indexItemStringify', indexItemStringify)
}

const onDrop2 = (event: DragEvent) => {
  const valueStringify = event.dataTransfer!.getData('value')
  const indexStringify = event.dataTransfer!.getData('indexStringify')
  const indexItemStringify = event.dataTransfer!.getData('indexItemStringify')
  if (!valueStringify || !indexStringify || !indexItemStringify) return

  const value = JSON.parse(valueStringify)
  const index = JSON.parse(indexStringify)
  const indexItem = JSON.parse(indexItemStringify)

  const dropTarget = (event.target as HTMLElement).closest('.kanban-item')

  if (dropTarget) {
    const dropTargetIndex = Array.from(dropTarget.parentElement!.children).indexOf(dropTarget)
    kanban.value[index].itens.splice(indexItem, 1)
    kanban.value[index].itens.splice(dropTargetIndex, 0, value)
  }

  if (marketIsGenerated.value) {
    putGeneratedPlanogram()
  }
}

onMounted(() => {
  document.addEventListener('click', (event) => {
    if (
      (event.target as HTMLElement).closest('.kanban-container') ||
      (event.target as HTMLElement).closest('.p-select-option')
    )
      return
    kanbanVisible.value = false
  })
})

function handleGeneratePlanogram() {
  if (marketIsGenerated.value) {
    putGeneratedPlanogram()
  }
}

function orderKanban(index: number) {
  const element = document.getElementById(kanban.value[index].id)
  const orderDirection = element?.getAttribute('aria-sort') as string

  if (orderDirection === 'ascending') {
    if (kanban.value[index].id === 'grammage') {
      kanban.value[index].itens = kanban.value[index].itens.sort((a, b) => {
        const numA = parseInt(a)
        const numB = parseInt(b)
        return numA - numB
      })

      element?.setAttribute('aria-sort', 'descending')
      putGeneratedPlanogram()
      return
    }
    kanban.value[index].itens = kanban.value[index].itens.sort()
    element?.setAttribute('aria-sort', 'descending')
    putGeneratedPlanogram()
  }
  if (orderDirection === 'descending') {
    if (kanban.value[index].id === 'grammage') {
      kanban.value[index].itens = kanban.value[index].itens
        .sort((a, b) => {
          const numA = parseInt(a)
          const numB = parseInt(b)
          return numA - numB
        })
        .reverse()
      element?.setAttribute('aria-sort', 'ascending')
      putGeneratedPlanogram()
      return
    }
    kanban.value[index].itens = kanban.value[index].itens.sort().reverse()
    element?.setAttribute('aria-sort', 'ascending')
    putGeneratedPlanogram()
  }
}
</script>

<template>
  <div
    class="fixed h-fit transition-all duration-300 ease-in-out z-50 kanban-container max-md:w-full max-md:left-0"
    :class="[
      appSideMenuStore.isAppSideMenuExpanded
        ? 'left-[247px] w-[calc(100%-247px)] '
        : 'left-[96px] w-[calc(100%-96px)]',
      kanbanVisible ? 'bottom-[87px] ' : '-bottom-[275px] '
    ]"
  >
    <div class="w-full h-full relative">
      <div
        class="h-[30px] border absolute -top-[30px] left-1/2 -translate-x-1/2 border-neutral-600 border-b-transparent rounded-t-2xl w-[100px] bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center mx-auto text-sm cursor-pointer gap-1"
        @click="kanbanVisible = !kanbanVisible"
      >
        <span>Kanban</span>
        <ChevronUpIcon v-if="kanbanVisible" class="w-4 h-4 !text-neutral-600" />
        <ChevronDownIcon v-else class="w-4 h-4 !text-neutral-600" />
      </div>
      <div
        class="w-full flex flex-col px-8 h-[360px] bg-neutral-50 dark:bg-neutral-950 py-5 border-y border-neutral-600 overflow-x-auto"
      >
        <div class="flex justify-between mb-6 gap-5 w-fit">
          <div class="flex items-center gap-3">
            <p>Frentes Mínimas</p>

            <Select
              :options="minFrontsOptions"
              optionValue="value"
              optionLabel="label"
              v-model="parameters.minFronts"
              @change="handleGeneratePlanogram"
            />
          </div>

          <div class="flex items-center gap-3">
            <p class="min-w-[100px]">Prateleiras para Caixas</p>

            <Select
              :options="shelfForBoxesOptions"
              optionValue="value"
              optionLabel="label"
              v-model="parameters.shelfForBoxes"
              @change="handleGeneratePlanogram"
            />
          </div>

          <div class="flex items-center gap-3">
            <p>Taxa de Invasão</p>

            <Select
              :options="shelfInvasionOptions"
              optionValue="value"
              optionLabel="label"
              v-model="parameters.shelfInvasion"
              @change="handleGeneratePlanogram"
              class="w-[110px]"
            />
          </div>

          <div class="flex items-center gap-3">
            <p>Estratégia de Exposição</p>

            <Select
              :options="strategyOptions"
              optionValue="value"
              optionLabel="label"
              v-model="parameters.strategy"
              @change="handleGeneratePlanogram"
              class="w-[220px]"
            />
          </div>

          <div class="flex items-center gap-3">
            <p>Organização Visual</p>

            <Select
              :options="visualOrganization"
              optionValue="value"
              optionLabel="label"
              v-model="parameters.orientation"
              @change="handleGeneratePlanogram"
              class="w-[220px]"
            />
          </div>
        </div>

        <div
          class="flex justify-between gap-5 overflow-auto"
          @dragenter.prevent
          @dragover.prevent
          @drop="onDrop($event)"
        >
          <div
            v-for="(n, index) in kanban"
            class="bg-neutral-100 dark:bg-neutral-900 max-w-[260px] w-full h-[240px] min-w-[260px] px-4 py-2 rounded-xl kanban-option"
            :key="index"
            :draggable="true"
            @dragstart="startDrag($event, index)"
          >
            <div class="flex gap-8 justify-between mb-2">
              <p>
                {{ n.title }}
                <Button
                  @click="() => orderKanban(index)"
                  unstyled
                  icon="pi pi-arrow-right-arrow-left rotate-90"
                />
              </p>
              <ToggleSwitch v-model="n.active" @change="handleGeneratePlanogram" />
            </div>

            <div
              class="flex flex-col gap-1 overflow-y-auto max-h-[85%]"
              :id="n.id"
              @dragenter.prevent
              @dragover.prevent
              @drop="onDrop2($event)"
              aria-sort="ascending"
            >
              <div
                v-for="(item, index2) in n.itens"
                class="px-3 py-2 bg-neutral-50 dark:bg-neutral-950 rounded-md kanban-item"
                :key="index2"
                :draggable="true"
                @dragstart="startDrag2($event, index, index2)"
              >
                {{ item }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
