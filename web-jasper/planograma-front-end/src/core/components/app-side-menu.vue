<script setup lang="tsx">
import {
  FlClipboardSettings,
  FlClipboardTaskListLtr,
  FlDataUsageSettings,
  FlDocumentCheckmark,
  FlDocumentData,
  FlDocumentLandscapeData,
  FlDocumentSync,
  FlDocumentTable,
  FlDocumentTableCheckmark,
  FlDocumentTableCube,
  FlScreenPerson,
  FlSpace3D,
  FlTableOffset,
  ReDashboardLine,
  TaPhotoCheck
} from '@kalimahapps/vue-icons'
import type { MenuItem } from 'primevue/menuitem'
import { computed, type ComputedRef, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import CalendarPersonIcon from '@/core/components/icons/calendar-person-icon.vue'
import DashboardLineIcon from '@/core/components/icons/dashboard-line-icon.vue'
import DocumentComentsIcon from '@/core/components/icons/document-coments-icon.vue'
import DocumentPercentIcon from '@/core/components/icons/document-percent-icon.vue'
import DocumentSettingsIcon from '@/core/components/icons/document-settings-icon.vue'
import DocumentTableSearchIcon from '@/core/components/icons/document-table-search-icon.vue'
import DocumentValidationIcon from '@/core/components/icons/document-validation-icon.vue'
import MonitorPlayIcon from '@/core/components/icons/monitor-play-icon.vue'
import { useAppSideMenuStore } from '@/core/stores/app-side-menu-store'
import { usePermissions } from '@/infra/hooks/global/use-permissions'

import { useVerifyUserGroup } from '../model/hooks/use-verify-user-group'
import CalendarWithGear from './icons/calendar-with-gear.vue'
import ChevronDownIcon from './icons/chevron-down-icon.vue'
import ChevronUpIcon from './icons/chevron-up-icon.vue'
import ConfigClientIcon from './icons/config-client-icon.vue'
import DatabaseIcon from './icons/database-icon.vue'
import DocumentHistoryplanogram from './icons/document-history-planogram.vue'
import DocumentNewProductsIcon from './icons/document-new-products-icon.vue'
import DocumentSettingIcon2 from './icons/document-setting-icon-2.vue'
import DocumentViewIcon from './icons/document-view-icon.vue'
import GeneralNotificationIcon from './icons/general-notification-icon.vue'
import HandShakeIcon from './icons/hand-shake-icon.vue'
import jbpIcon from './icons/jbp-icon.vue'
import NotificationIcon from './icons/notification-icon.vue'
import PanelNewIcon from './icons/panel-new-icon.vue'
import PaperWithPlus from './icons/paper-with-plus.vue'
import ProductCollectIcon from './icons/product-collect-icon.vue'
import ReportinProductIcon from './icons/reportin-product-icon.vue'

const appSideMenuStore = useAppSideMenuStore()

const { isWebjasper, isTenant } = useVerifyUserGroup()
const router = useRouter()
const route = useRoute()

const resolveRoute = (path: string) => {
  if (path.trim().length === 0) return ''
  return router.resolve({ path: `${path}` }).href
}

const { data: me } = useGetMe()

const permissions = computed(() => {
  return me.value?.screens
})

const panelMenuExpandedKeys = ref<Record<string, string>>({})
// Subitens que possuem a rota home ('/') precisam de rota
const panelMenuItemsPlanograms = computed<(MenuItem & { route?: string })[]>(() => {
  return [
    {
      label: 'Dashboard',
      iconComponent: DashboardLineIcon,
      key: 'dashboard',
      visible: !!usePermissions(permissions, 'Dashboard'),
      items: [
        {
          label: 'Visão Geral',
          icon: 'pi pi-chart-bar',
          route: '/planogramas/dashboard',
          visible: !!usePermissions(permissions, 'Dashboard', 'Visão Geral')
        },
        {
          label: 'Indicadores de Desempenho',
          icon: 'pi pi-chart-line',
          command: () => {
            window.open('https://metabase.webjasper.com.br', '_blank')
          },
          route: ' ',
          visible: !!usePermissions(permissions, 'Dashboard', 'Indicadores de Desempenho')
        }
      ]
    },
    {
      label: 'Configuração de Cliente',
      iconComponent: ConfigClientIcon,
      key: 'configuracao-de-cliente',
      visible: !!usePermissions(permissions, 'Configuração do Cliente'),
      items: [
        {
          label: 'Banco de Dados',
          iconComponent: DatabaseIcon,
          route: '/planogramas/banco-de-dados',
          visible: !!usePermissions(permissions, 'Configuração do Cliente', 'Banco de Dados')
        }
      ]
    },
    {
      label: 'Banco de Imagens',
      icon: 'pi pi-image',
      key: 'banco-de-imagens',
      visible: !!usePermissions(permissions, 'Banco de Imagens'),
      items: [
        {
          label: 'Biblioteca de Imagens',
          icon: 'pi pi-images',
          route: '/planogramas/biblioteca-imagens',
          visible: !!usePermissions(permissions, 'Banco de Imagens', 'Biblioteca de Imagens')
        }
      ]
    },
    {
      label: 'Gestão de Planogramas',
      iconComponent: DocumentSettingsIcon,
      key: 'gestao-de-planogramas',
      visible: !!usePermissions(permissions, 'Gestão de Planogramas'),
      items: [
        {
          label: 'Criar Novo Planograma',
          icon: 'pi pi-plus-circle',
          route: '/planogramas/criar',
          visible:
            !!usePermissions(permissions, 'Gestão de Planogramas', 'Criar Novo Planograma') &&
            isWebjasper.value
        },
        {
          label: 'Criar Novo Planograma',
          icon: 'pi pi-plus-circle',
          route: '/planogramas/criar',
          visible:
            !!usePermissions(permissions, 'Gestão de Planogramas', 'Criar Novo Planograma') &&
            isTenant.value
        },
        {
          label: 'Editar Planograma',
          icon: 'pi pi-file-edit',
          route: '/planogramas/editar',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Editar Planograma')
        },
        {
          label: 'Validar Planograma',
          iconComponent: DocumentValidationIcon,
          route: '/planogramas/validar',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Validar Planograma')
        },
        {
          label: 'Visualizar Planograma',
          iconComponent: DocumentViewIcon,
          route: '/planogramas/visualizar',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Visualizar Planograma')
        },
        {
          label: 'Confirmar Execução',
          iconComponent: TaPhotoCheck,
          route: '/planogramas/confirmar-execucao',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Confirmar Execução')
        },
        {
          label: 'Verificar Execução em Loja',
          iconComponent: FlClipboardTaskListLtr,
          route: '/planogramas/verificar-execucao-em-loja',
          visible: !!usePermissions(
            permissions,
            'Gestão de Planogramas',
            'Verificar Execução em Loja'
          )
        },
        {
          label: 'Visualizar QR Code',
          icon: 'pi pi-qrcode',
          route: '/planogramas/qrcode',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Visualizar QR Code')
        },
        {
          label: 'Novos Produtos no Planograma',
          iconComponent: DocumentNewProductsIcon,
          route: '/planogramas/novos-produtos',
          visible: !!usePermissions(
            permissions,
            'Gestão de Planogramas',
            'Novos Produtos no Planograma'
          )
        },
        {
          label: 'Histórico de Revisões',
          iconComponent: DocumentHistoryplanogram,
          route: '/planogramas/historico',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Histórico de Revisões')
        },
        {
          label: 'Comentários Recebidos sobre Planogramas',
          iconComponent: DocumentComentsIcon,
          route: '/planogramas/comentarios',
          visible: !!usePermissions(
            permissions,
            'Gestão de Planogramas',
            'Comentários Recebidos sobre Planogramas'
          )
        },
        {
          label: 'Gerenciar Planograma',
          iconComponent: DocumentSettingIcon2,
          route: '/planogramas/gerenciar',
          visible: !!usePermissions(permissions, 'Gestão de Planogramas', 'Gerenciar Planograma')
        }
      ]
    },
    {
      label: 'Controle de Estoque',
      iconComponent: FlDocumentTableCube,
      key: 'controle-de-estoque',
      visible: !!usePermissions(permissions, 'Controle de Estoque'),
      items: [
        {
          label: 'Auditoria de Produtos em Gôndola',
          iconComponent: DocumentTableSearchIcon,
          route: '/planogramas/produtos-em-gondola',
          visible: !!usePermissions(
            permissions,
            'Controle de Estoque',
            'Auditoria de Produtos em Gôndola'
          )
        },
        {
          label: 'Parametrização de Exposição de Produtos',
          iconComponent: DocumentPercentIcon,
          route: '/planogramas/parametrizacao-de-produtos',
          visible: !!usePermissions(
            permissions,
            'Controle de Estoque',
            'Parametrização de Exposição de Produtos'
          )
        }
      ]
    },
    {
      label: 'Monitoramento de atividades',
      iconComponent: FlDocumentLandscapeData,
      key: 'activity-monitoring',
      visible: !!usePermissions(permissions, 'Monitoramento de atividades'),
      items: [
        {
          label: 'Controle de Atividades',
          iconComponent: FlDocumentData,
          route: '/planogramas/controle-de-atividades',
          visible: !!usePermissions(
            permissions,
            'Monitoramento de atividades',
            'Análise de Planogramas'
          )
        },
        {
          label: 'Análise de Planogramas',
          iconComponent: FlDocumentData,
          route: '/planogramas/analise',
          visible: !!usePermissions(
            permissions,
            'Monitoramento de atividades',
            'Controle de Atividades'
          )
        }
      ]
    },
    {
      label: 'Notificações Gerais',
      iconComponent: GeneralNotificationIcon,
      key: 'notifications',
      items: [
        {
          label: 'Notificações',
          iconComponent: NotificationIcon,
          route: '/planogramas/notificacao'
        }
      ]
    },
    {
      label: 'Visitas Programadas',
      iconComponent: CalendarPersonIcon,
      key: 'visitas-programadas',
      visible: !!usePermissions(permissions, 'Visitas Programadas'),
      items: [
        {
          label: 'Cadastro de Agências',
          iconComponent: PaperWithPlus,
          route: '/planogramas/cadastro-agencia',
          visible: !!usePermissions(permissions, 'Visitas Programadas', 'Cadastro de Agências')
        },
        {
          label: 'Visitas Solicitadas',
          icon: 'pi pi-send',
          route: '/planogramas/visitas-solicitadas',
          visible: !!usePermissions(permissions, 'Visitas Programadas', 'Visitas Solicitadas')
        },
        {
          label: 'Visitas Aprovadas e Recusadas',
          iconComponent: CalendarWithGear,
          route: '/planogramas/visitas-aprovadas-recusadas',
          visible: !!usePermissions(
            permissions,
            'Visitas Programadas',
            'Visitas Aprovadas e Recusadas'
          )
        },
        {
          label: 'Visitas Executadas',
          icon: 'pi pi-check-circle',
          route: '/planogramas/visitas-executadas',
          visible: !!usePermissions(permissions, 'Visitas Programadas', 'Visitas Executadas')
        }
      ]
    },
    {
      label: 'Estrutura Mercadológica',
      icon: 'pi pi-sitemap',
      key: 'estrutura-mercadologica',
      visible: !!usePermissions(permissions, 'Estrutura Mercadologica'),
      items: [
        {
          label: 'Acesso Mercadológico',
          iconComponent: FlDocumentTable,
          route: '/planogramas/acesso-mercadologico',
          visible: !!usePermissions(permissions, 'Estrutura Mercadologica', 'Acesso Mercadológico')
        }
      ]
    }
  ]
})

const panelMenuItemsTrade = computed<(MenuItem & { route?: string })[]>(() => {
  return [
    {
      label: 'Dashboard',
      iconComponent: ReDashboardLine,
      key: 'dashboard-trade',
      items: [
        {
          label: 'Painel de Desempenho',
          iconComponent: PanelNewIcon,
          route: '/trade/painel-de-desempenho'
        }
      ]
    },
    {
      label: 'Central de Negociações',
      iconComponent: HandShakeIcon,
      key: 'gestao-trade',
      items: [
        {
          label: 'Cadastro de Oportunidades',
          icon: 'pi pi-plus-circle',
          route: '/trade/cadastro-de-oportunidades'
        },
        {
          label: 'Negociação de Espaços Físicos',
          iconComponent: FlSpace3D,
          route: '/trade/negociacao-de-espacos-fisicos'
        },
        {
          label: 'Negociação de Check Stand',
          iconComponent: FlTableOffset,
          route: '/trade/check-stand'
        },
        {
          label: 'Negociação de Retail Media',
          iconComponent: FlScreenPerson,
          route: '/trade/retail-media'
        }
      ]
    },
    {
      label: 'Contratos e Gerenciamento',
      iconComponent: jbpIcon,
      key: 'contratos-gerenciamento',
      items: [
        {
          label: 'Gerenciar Contratos',
          iconComponent: FlClipboardSettings,
          route: '/trade/gerenciar-contratos'
        }
      ]
    },
    {
      label: 'Monitoramento e Relatórios',
      iconComponent: FlDocumentData,
      key: 'monitoramento-e-relatorios',
      items: [
        {
          label: 'Validação de Execução',
          iconComponent: FlDocumentCheckmark,
          route: '/trade/validacao-de-execucao'
        },
        {
          label: 'Controle de Negociação',
          iconComponent: FlDocumentLandscapeData,
          route: '/trade/controle-de-negociacao'
        },
        {
          label: 'Relatório de Execução',
          iconComponent: FlDocumentTableCheckmark,
          route: '/trade/relatorio-de-execucao'
        }
      ]
    }
  ]
})

const panelMenuItemsValidityControl = computed<(MenuItem & { route?: string })[]>(() => {
  return [
    {
      label: 'Dashboard',
      iconComponent: ReDashboardLine,
      key: 'dashboard-validity-control',
      items: [
        {
          label: 'Visão Geral',
          icon: 'pi pi-chart-bar',
          route: '/controle-validade/dashboard'
        }
      ]
    },
    {
      label: 'Coleta de Produtos',
      iconComponent: ProductCollectIcon,
      key: 'collect-products',
      items: [
        {
          label: 'Coleta de Dados',
          iconComponent: FlDocumentSync,
          route: '/controle-validade/coleta-de-dados'
        }
      ]
    },
    {
      label: 'Relatórios e Gerenciamento de Produtos',
      iconComponent: ReportinProductIcon,
      key: 'validity-control',
      items: [
        {
          label: 'Gerenciar Produtos',
          iconComponent: FlDataUsageSettings,
          route: '/controle-validade/product-management'
        }
      ]
    }
  ]
})

const menuMap: Record<string, ComputedRef<MenuItem[]>> = {
  '/trade': panelMenuItemsTrade,
  '/planogramas': panelMenuItemsPlanograms,
  '/controle-validade': panelMenuItemsValidityControl
}

const activePanelMenuItems = computed(() => {
  const match = Object.entries(menuMap).find(([prefix]) => route.path.startsWith(prefix))
  return match?.[1].value ?? []
})

function checkIfRouteIsActive(path: string) {
  if (path === '/') {
    return route.path === path
  }

  return route.fullPath.includes(path)
}
function isPanelMenuExpanded(key?: string) {
  if (key) {
    return panelMenuExpandedKeys.value[key]
  }
}

panelMenuItemsPlanograms.value.forEach((item) => {
  if (item.items) {
    item.items.forEach((subItem) => {
      if (checkIfRouteIsActive(subItem.route) && item.key) {
        panelMenuExpandedKeys.value = { [item.key]: item.key }
      }
    })
  }
})

const itemsMenuApps = ref([
  {
    label: 'SEUS APLICATIVOS',
    items: [
      {
        label: 'Planograma',
        icon: 'WebJasperWhite'
      },
      {
        label: 'Trade Marketing',
        icon: 'web-jasper-orange-icon'
      },
      {
        label: 'Controle Validade',
        icon: 'web-jasper-black-icon'
      }
    ]
  }
])
</script>

<template>
  <div
    :class="[
      'flex justify-between min-w-[96px] py-8 flex-col fixed top-[102px] h-[calc(100vh-102px)] left-0 bg-neutral-50 dark:bg-neutral-950 z-20 transition-all duration-300 ease-in-out',
      appSideMenuStore.isAppSideMenuExpanded ? 'w-[247px]' : 'w-[96px]',
      !appSideMenuStore.isAppSideMenuHidden
        ? 'max-md:w-0 max-md:hidden'
        : 'max-md:w-full max-md:flex'
    ]"
  >
    <Button
      @click="appSideMenuStore.toggleAppSideMenu"
      unstyled
      class="absolute top-[15px] -right-[25px] flex items-center justify-center min-w-[25px] max-w-[25px] min-h-[25px] max-h-[25px] bg-neutral-50 dark:bg-neutral-950 rounded-r-full"
    >
      <ChevronUpIcon
        :class="[
          'stroke-primary-500 w-5 transition-all duration-300 ease-in-out',
          appSideMenuStore.isAppSideMenuExpanded ? '-rotate-90' : 'rotate-90'
        ]"
      />
    </Button>

    <div class="flex justify-center overflow-x-hidden overflow-y-auto">
      <PanelMenu
        pt:item:submenu="!bg-blue-500"
        :model="activePanelMenuItems"
        class="w-full md:w-80 p-padding-0"
        v-model:expandedKeys="panelMenuExpandedKeys"
      >
        <template #item="{ item }">
          <div>
            <RouterLink v-if="item.route" :to="resolveRoute(item.route)">
              <div
                v-ripple
                class="relative flex items-center px-4 py-4 overflow-x-hidden font-normal cursor-pointer text-neutral-800 dark:text-neutral-50"
                :class="{
                  'bg-[#EE632E1A] dark:bg-[#EE632E1A] text-orange-500 dark:text-orange-500 active-route':
                    checkIfRouteIsActive(item.route),
                  'pl-8': true && !item.key
                }"
              >
                <div :class="['flex items-center justify-center min-h-6']">
                  <div class="flex gap-2 items-center justify-center">
                    <component
                      v-if="item.iconComponent"
                      :is="item.iconComponent"
                      :class="[
                        item.label === 'Confirmar Execução' &&
                          '!fill-none stroke-neutral-600 dark:stroke-neutral-50',
                        'min-h-6 max-h-6 min-w-6 max-w-6 dark:fill-neutral-50 fill-neutral-600',
                        checkIfRouteIsActive(item.route) &&
                          'dark:fill-orange-500 fill-orange-500 active-route',
                        item.label === 'Confirmar Execução' &&
                          checkIfRouteIsActive(item.route) &&
                          '!fill-none !stroke-orange-500 dark:!stroke-orange-500',
                        appSideMenuStore.isAppSideMenuExpanded ? 'w-6' : 'w-full'
                      ]"
                    />
                    <span
                      v-if="!item.iconComponent"
                      :class="item.icon"
                      class="min-h-6 max-h-6 min-w-6 max-w-6"
                    />
                    <span
                      :class="[
                        item.key || (checkIfRouteIsActive(item.route) && 'font-semibold'),
                        appSideMenuStore.isAppSideMenuExpanded
                          ? 'w-fit'
                          : 'overflow-ellipsis whitespace-nowrap truncate w-0'
                      ]"
                      >{{ item.label }}</span
                    >
                  </div>
                </div>

                <div
                  class="absolute h-[28px] w-[5px] rounded-tl-lg rounded-bl-lg right-[0px] top-1/2 transform -translate-y-1/2 bg-orange-500"
                  v-if="checkIfRouteIsActive(item.route)"
                ></div>
              </div>
            </RouterLink>
            <button
              v-else
              v-ripple
              class="flex items-center w-full px-4 py-4 cursor-pointer fill-neutral-800 dark:fill-neutral-50 text-neutral-800 dark:text-neutral-50 overflow-x-hidden"
            >
              <div :class="['flex items-center justify-center min-h-6']">
                <div class="flex gap-2 items-center justify-center">
                  <component
                    v-if="item.iconComponent"
                    :is="item.iconComponent"
                    :class="[
                      'flex fill-neutral-800 dark:fill-neutral-50 min-h-6 max-h-6 min-w-6',
                      appSideMenuStore.isAppSideMenuExpanded ? 'w-6' : 'w-full'
                    ]"
                  />
                  <span
                    v-if="!item.iconComponent"
                    :class="item.icon"
                    class="min-h-6 max-h-6 min-w-6 max-w-6"
                  />
                  <span
                    :class="[
                      'flex font-semibold text-left transition-all duration-300 ease-in-out',
                      appSideMenuStore.isAppSideMenuExpanded
                        ? 'w-fit'
                        : 'overflow-ellipsis whitespace-nowrap truncate hidden'
                    ]"
                    >{{ item.label }}</span
                  >
                </div>
              </div>

              <ChevronDownIcon
                :class="[
                  'flex min-h-6 max-h-6 min-w-6 ml-auto transition-all duration-300 ease-in-out',
                  item.items && isPanelMenuExpanded(item.key) && 'rotate-180',
                  appSideMenuStore.isAppSideMenuExpanded ? 'w-6' : 'w-full'
                ]"
              />
            </button>
          </div>
        </template>
      </PanelMenu>
    </div>

    <Divider class="md:!hidden !mt-0" />

    <Menu
      ref="menuApps"
      id="overlay_tmenuapps"
      :model="itemsMenuApps"
      class="!border-none mb-5 md:hidden"
    >
      <template #item="{ item, label }">
        <div class="flex items-center justify-start gap-6 cursor-pointer p-2">
          <img :src="`src/assets/images/${item.icon}.png`" alt="Icon" class="h-8 w-8" />
          <span class="text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6">{{
            label
          }}</span>
        </div>
      </template>
    </Menu>

    <Button
      class="flex items-center justify-center min-w-[55px] max-h-[51px] !bg-neutral-500 mx-6 !rounded-[12px]"
      severity="secondary"
    >
      <p
        :class="[
          'font-bold text-sm text-ellipsis truncate text-neutral-50 dark:text-neutral-950 transition-all duration-300 ease-in-out',
          appSideMenuStore.isAppSideMenuExpanded
            ? 'w-fit'
            : 'overflow-ellipsis whitespace-nowrap hidden'
        ]"
      >
        TUTORIAIS DE USO
      </p>
      <MonitorPlayIcon height="18" width="18" class="fill-neutral-50 dark:fill-neutral-950" />
    </Button>
  </div>
</template>

<style lang="css" setup module>
.p-panelmenu-panel {
  padding: 0 !important;
}

.p-padding-0 ul {
  padding-left: 0 !important;
}

.p-panelmenu-panel:has(.active-route) button {
  color: theme('colors.orange.500');
  fill: theme('colors.orange.500');
}

::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

::-webkit-scrollbar-track {
  background: theme('colors.neutral.700');
}

::-webkit-scrollbar-thumb {
  background: theme('colors.orange.500');
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: theme('colors.orange.600');
}
</style>
