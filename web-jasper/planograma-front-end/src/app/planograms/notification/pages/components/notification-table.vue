<script setup lang="tsx">
import type { DataTableRowClickEvent } from 'primevue/datatable'
import { computed } from 'vue'

import type {
  Notification,
  NotificationSelectedOptions
} from '@/app/planograms/notification/model/models/notification'
import AppLoading from '@/core/components/app-loading.vue'
import MessageIcon from '@/core/components/icons/message-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useTableSettings from '@/core/model/hooks/use-table-settings'

import { NotificationsHooksFactory } from '../../model/hooks/notifications-hooks-factory'

const { useGetNotificationsWithParams, useUpdateNotifications } = NotificationsHooksFactory().tenant

const selectedFilterOptions = defineModel<NotificationSelectedOptions>('selectedFilterOptions')

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const params = computed(() => {
  return {
    ...selectedFilterOptions.value,
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { data: notifications, isFetching } = useGetNotificationsWithParams(params)
const { mutateAsync: updateNotification } = useUpdateNotifications()

const getRowClass = (notification: Notification) => {
  return notification.isRead ? 'bg-neutral-50 dark:bg-neutral-950 ' : 'bg-orange-row'
}

const readMessage = async (event: DataTableRowClickEvent) => {
  const notificationId = event.data.id
  const body = [{ id: notificationId }]

  return await updateNotification(body)
}
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="notifications?.data"
      :loading="isFetching"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      :rowClass="getRowClass"
      @row-click="readMessage"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />
          </div>
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhuma notificação com este nome
        </div>
      </template>

      <Column
        body-class="!text-neutral-500 text-sm"
        sortable
        header="Mensagem"
        class="sort-filter-message"
        :sort-field="() => customSort('message', 'sort-filter-message', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-4">
            <div v-if="!slotProps.data.isRead" class="ellipse" />
            <div class="flex">
              <MessageIcon />
            </div>
            <div class="flex flex-col">
              <p class="text-sm font-bold text-neutral-800 dark:text-neutral-50">
                {{ slotProps.data.title }}
              </p>
              <p class="text-sm">{{ slotProps.data.message }}</p>
            </div>
          </div>
        </template>
      </Column>

      <Column
        bheader-class="!text-neutral-400"
        body-class="!text-neutral-500 text-sm"
        sortable
        header="Data"
        class="sort-filter-created_at"
        :sort-field="() => customSort('created_at', 'sort-filter-created_at', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-4">
            <p class="text-sm font-normal !text-neutral-500">
              {{ slotProps.data.createdAt }}
            </p>
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="notifications?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden">
    <DataView :value="notifications?.data" data-key="id">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 pt-4 pb-2">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              fluid
              class="w-full h-9 !rounded-lg dark:!border-neutral-600"
            />
          </IconField>
          <Select
            v-model="pagination.perPage"
            :options="resultsPerPageFormatted"
            optionLabel="label"
            option-value="value"
            class="w-full h-[38px] dark:!border-neutral-600"
          />
        </div>
      </template>
      <template #list="slotProps">
        <div class="flex flex-col">
          <div
            v-for="(item, index) in slotProps.items"
            :key="index"
            :class="{
              'bg-orange-row': !item.isRead,
              'bg-neutral-50 dark:bg-neutral-950 ': item.isRead
            }"
          >
            <div
              class="px-4 py-3"
              :class="{ 'border-t border-surface-200 dark:border-neutral-800': index !== 0 }"
            >
              <div class="flex items-center gap-4 mb-4">
                <div v-if="!item.isRead" class="ellipse" />
                <div>
                  <MessageIcon />
                </div>
                <p class="text-sm font-bold">{{ item.title }}</p>
              </div>
              <div
                class="flex justify-between gap-4 mb-4 pb-1 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium">Mensagem</p>
                <p class="text-right">{{ item.message }}</p>
              </div>
              <div class="flex justify-between">
                <p class="font-medium">Data</p>
                <p>{{ DateTimeHelpers.formatDateTime(item.createdAt) }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="notifications?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
</template>

<style lang="css">
.p-select {
  border-radius: 8px !important;
}
.p-paginator {
  background-color: var(--p-paginator-background-custom) !important;
}

.p-paginator-page.p-paginator-page-selected {
  background-color: theme('colors.orange.500') !important;
  color: #ffffff !important;
}

.ellipse {
  width: 9px;
  height: 9px;
  background-color: theme('colors.orange.500');
  border-radius: 50%;
}

.bg-orange-row {
  background: #ee632e1a !important;
}
</style>
