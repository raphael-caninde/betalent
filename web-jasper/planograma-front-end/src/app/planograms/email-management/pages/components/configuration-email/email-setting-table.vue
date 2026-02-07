<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'

import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useStockoutEmailStore } from '@/core/stores/stockout-email.store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import { EmailSettingHooksFactory } from '../../../infra/hooks/email-settings-hooks'
import type { EmailSetting } from '../../../infra/models/email-settings-models'
import CreateOrEditSettingEmailModal from './create-or-edit-setting-email-modal.vue'

const { selectEmailSetting, createSettingEmailModal } = storeToRefs(useStockoutEmailStore())

const { useGet, useActive, useDisable, useDelete } = EmailSettingHooksFactory()

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const params = computed(() => {
  return {
    ...pagination,
    search: debouncedSearch.value,
    ...sort
  }
})

const { data: emailSetting, isFetching } = useGet(params)
const { mutate: disableEmailSetting } = useDisable()
const { mutate: activeEmailSetting } = useActive()
const { mutateAsync: deleteEmailSetting } = useDelete()

const { exportFile, items, toggle } = useExportTableFile()

const confirm = useConfirm()

function toggleStatusDisable(emailSettingId: number) {
  confirm.require({
    message: 'Deseja realmente desativar esta configuração?',
    header: 'Deseja desativar essa configuração?',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Desativar',
      class:
        '!rounded-full !py-3 !px-3 !w-[140px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      disableEmailSetting(emailSettingId)
    }
  })
}

function toggleStatusActive(emailSettingId: number) {
  activeEmailSetting(emailSettingId)
}

const menuTable = ref()
const itemsTable = ref([
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      if (selectEmailSetting.value) createSettingEmailModal.value = true
    }
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      if (selectEmailSetting.value) handleDeleteConfirm(Number(selectEmailSetting.value.id))
    }
  }
])

const toggleTable = (event: MouseEvent, email: EmailSetting) => {
  menuTable.value.toggle(event)
  selectEmailSetting.value = email
}

function handleDeleteConfirm(emailSettingId: number) {
  confirm.require({
    message: 'Confirmação de exclusão',
    header: 'Você tem certeza que deseja excluir esta configuração?',
    icon: 'pi pi-exclamation-circle',

    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-[140px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      deleteEmailSetting(emailSettingId)
    }
  })
}
</script>

<template>
  <div>
    <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
      <DataTable
        :value="emailSetting?.data"
        sortMode="single"
        size="large"
        scroll-height="600px"
        stripedRows
        scrollable
        :loading="isFetching"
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
                  class="h-9 !rounded-lg dark:!border-neutral-600"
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

              <Button
                unstyled
                class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
                @click="toggle"
              >
                <template #default>
                  <div class="flex items-center gap-6">
                    <p>Exportar</p>
                    <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
                  </div>
                </template>
              </Button>

              <Popover ref="exportFile">
                <div class="flex flex-col gap-4 p-4">
                  <Button
                    unstyled
                    v-for="item in items"
                    :key="item.label"
                    class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
                    @click="(event) => item.command(event)"
                  >
                    <IconFormat :item="item" />
                  </Button>
                </div>
              </Popover>
            </div>
          </div>
        </template>

        <template #empty>
          <div class="flex items-center justify-center gap-2 py-8">
            <SearchPlus class="fill-yellow-50" />
            Não foi encontrado nenhuma configuração de email
          </div>
        </template>

        <Column
          field="dayOfWeek"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="Dia da Semana"
          class="day_of_week"
          :sort-field="() => customSort('day_of_week', 'day_of_week', sort)"
        />

        <Column
          field="runTime"
          body-class="!text-neutral-500 text-sm whitespace-nowrap"
          sortable
          header="Horário"
          class="run_time"
          :sort-field="() => customSort('run_time', 'run_time', sort)"
        />

        <Column
          field="category"
          body-class="!text-neutral-500 text-sm whitespace-nowrap"
          sortable
          header="Categoria"
          class="category"
          :sort-field="() => customSort('category', 'category', sort)"
        />

        <Column
          field="isActive"
          body-class="!text-neutral-500 text-sm"
          sortable
          header="Status"
          class="is_active"
          :sort-field="() => customSort('is_active', 'is_active', sort)"
        >
          <template #body="slotProps">
            <div class="flex gap-2 w-auto">
              <div class="w-[100px]">
                {{ slotProps.data.isActive ? 'Ativado' : 'Desativado' }}
              </div>
              <ToggleSwitch
                :model-value="slotProps.data.isActive"
                @change="
                  slotProps.data.isActive
                    ? toggleStatusDisable(slotProps.data.id)
                    : toggleStatusActive(slotProps.data.id)
                "
              />
            </div>
          </template>
        </Column>

        <Column body-class="!text-neutral-500 text-sm">
          <template #body="{ data }">
            <div class="flex items-center justify-end">
              <Button
                type="button"
                icon="pi pi-ellipsis-v"
                @click="(e) => toggleTable(e, data)"
                aria-haspopup="true"
                class="!border-none !bg-transparent"
                severity="secondary"
                aria-controls="overlay_menu"
              />
              <Menu ref="menuTable" id="overlay_menu" :model="itemsTable" :popup="true" />
            </div>
          </template>
        </Column>
      </DataTable>

      <Paginator
        :total-records="emailSetting?.meta.total"
        :rows="pagination.perPage"
        v-on:page="
          (pageState) => {
            pagination.page = pageState.page + 1
          }
        "
        v-model:first="rowIndex"
      />
    </div>
  </div>
  <CreateOrEditSettingEmailModal />
</template>
