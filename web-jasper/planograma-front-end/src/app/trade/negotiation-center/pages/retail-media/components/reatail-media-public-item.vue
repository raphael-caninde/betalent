<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import AppLoading from '@/core/components/app-loading.vue'
import LogoIcon from '@/core/components/icons/logo-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'

import { useGetRetailMediaPublicItem } from '../../../model/hooks/use-get-retail-media-public-item'

const route = useRoute()

const publicPageUrl = computed(() => route.params.publicPageUrl as string)

const { data: retailMediaItems } = useGetRetailMediaPublicItem(publicPageUrl)
</script>

<template>
  <div class="bg-neutral-100 dark:bg-neutral-900 flex min-h-dvh w-full flex-col items-center">
    <header
      class="h-[102px] w-full border-b border-b-neutral-200 bg-neutral-50 dark:bg-neutral-950 dark:border-b-neutral-800 px-6 flex items-center justify-between mb-10"
    >
      <LogoIcon class="h-[29px] max-md:h-[23px]" />
    </header>

    <div
      class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-0 w-full max-w-[1200px]"
    >
      <div>
        <p class="text-neutral-600 dark:text-neutral-400 font-semibold text-[24px] sm:text-[32px]">
          Negociação de Retail Media
        </p>
      </div>

      <div
        class="bg-neutral-50 dark:bg-neutral-950 w-full sm:w-fit flex flex-col sm:flex-row gap-2 sm:gap-10 px-4 py-6 rounded-xl"
      >
        <p>Valor da Negociação</p>
        <span class="text-primary-500 font-bold">
          {{
            NumberHelpers.formatNumberCurrencyBRl(
              Number(retailMediaItems?.reatil_media.negotiation_value) || 0
            )
          }}
        </span>
      </div>
    </div>

    <div class="bg-neutral-50 dark:bg-neutral-950 p-8 mt-8 rounded-xl w-full max-w-[1200px]">
      <div class="flex flex-col sm:flex-row gap-6 sm:gap-10">
        <div class="flex flex-col mb-8 md:w-3/12">
          <label for="" class="font-medium mb-2">Categoria</label>

          <p class="text-neutral-600">{{ retailMediaItems?.reatil_media.category }}</p>
        </div>

        <div class="flex flex-col mb-8 md:w-5/12">
          <label for="" class="font-medium mb-2">Fornecedor</label>

          <p class="text-neutral-600">{{ retailMediaItems?.reatil_media?.supplier.name }}</p>
        </div>

        <div class="flex flex-col md:w-3/12">
          <label for="" class="font-medium mb-2">Inicio e fim da Vigência</label>

          <p class="text-neutral-600">
            {{
              DateHelpers.formatDate(
                retailMediaItems?.reatil_media.initial_effective_date || 'Data não cadastrada'
              )
            }}
            -
            {{
              DateHelpers.formatDate(
                retailMediaItems?.reatil_media?.end_effective_date || 'Data não cadastrada'
              )
            }}
          </p>
        </div>
      </div>
    </div>

    <div
      class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden w-full max-w-[1200px] mx-5"
    >
      <DataTable
        ref="filterComponent"
        :value="retailMediaItems?.data"
        :loading="false"
        sortMode="single"
        size="large"
        scroll-height="600px"
        class="bg-neutral-50 dark:bg-neutral-950 p-10"
        scrollable
      >
        <template #loading>
          <div class="h-full w-full flex items-center">
            <AppLoading class="!w-[160px] !h-[160px] my-auto" />
          </div>
        </template>

        <template #empty>
          <div class="flex items-center justify-center gap-2 py-8">
            <SearchPlus class="fill-neutral-500" /> Não foi encontrado nenhuma negociação
          </div>
        </template>

        <Column
          header="Classificação"
          field="classification"
          body-class="!text-neutral-500 text-sm"
        >
          <template #body="{ data }">
            <div class="flex items-center gap-5">
              <img
                class="w-14 h-14 rounded-md object-cover"
                :src="data.classification.image"
                alt=""
              />
              <p>{{ data.classification.name }}</p>
            </div>
          </template>
        </Column>

        <Column header="Nº De Itens" field="numberOfItems" body-class="!text-neutral-500 text-sm" />

        <Column header="Valor da Negociação" body-class="!text-neutral-500 text-sm">
          <template #body="{ data }">
            {{ NumberHelpers.formatNumberCurrencyBRl(data.value) }}
          </template>
        </Column>

        <Column header="ID Lojas" field="stores" body-class="!text-neutral-500 text-sm">
          <template #body="{ data }">
            <div class="flex truncate">
              <p v-for="(ids, index) in data.stores" :key="ids">
                <span v-if="index !== 0" class="ml-1"> -</span> {{ ids }}
              </p>
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <div
      class="sm:hidden flex flex-col mt-4 sm:mt-6 md:mt-8 lg:mt-10 overflow-hidden rounded-xl mx-5"
    >
      <DataView :value="retailMediaItems?.data" data-key="id" class="rounded-t-xl">
        <template #list="slotProps">
          <div class="flex flex-col p-2">
            <div v-for="(item, index) in slotProps.items" :key="index">
              <div
                class="flex flex-col justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium text-neutral-950 dark:text-neutral-50">Classificação</p>

                <div
                  class="w-full text-right font-small text-sm text-neutral-500 flex flex-row items-end gap-2 justify-between"
                >
                  <img
                    v-if="item?.classification?.image"
                    class="w-12 h-12 rounded object-cover"
                    :src="item.classification?.image"
                    alt=""
                  />
                  <span class="break-words w-full text-right">{{
                    item?.classification?.name || '-'
                  }}</span>
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                  Nº De Itens
                </p>
                <div class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                  {{ item?.numberOfItems || '-' }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                  Valor da Negociação
                </p>
                <div class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                  {{ NumberHelpers.formatNumberCurrencyBRl(item.value) }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                  ID Lojas
                </p>
                <div
                  class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500 truncate"
                >
                  <template v-if="item?.stores?.length">
                    <span v-for="(id, index) in item.stores" :key="id">
                      <span v-if="index !== 0"> - </span>{{ id }}
                    </span>
                  </template>
                  <span v-else>-</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </DataView>
    </div>
  </div>
</template>
