import { createRouter, createWebHistory } from 'vue-router'

import {
  redirectIfIsAuthenticated,
  redirectIfIsNotAuthorized,
  requiresAuth
} from './app/planograms/identity/infra/authentication-middlewares'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/planogramas/dashboard' },
    {
      path: '/login',
      component: () => import('./app/planograms/identity/pages/login.vue'),
      meta: { redirectIfIsAuthenticated: true }
    },
    {
      path: '/esqueceu-a-senha',
      component: () => import('./app/planograms/identity/pages/forgot-password.vue')
    },
    {
      path: '/redefinir-senha',
      component: () => import('./app/planograms/identity/pages/reset-password.vue')
    },
    {
      path: '/visitas-programadas/:id',
      component: () =>
        import(
          './app/planograms/sheduled-visits/pages/check-in-and-check-out/approved-and-refused-visits-checkin.vue'
        )
    },
    {
      path: '/retail-media/visualization-item/:publicPageUrl',
      component: () =>
        import(
          './app/trade/negotiation-center/pages/retail-media/components/reatail-media-public-item.vue'
        )
    },
    {
      path: '/relatorio-de-execucao/type/:type/:publicPageUrl',
      component: () =>
        import(
          './app/trade/monitoring-and-reporting/pages/execution-report/components/execution-report-public.vue'
        )
    },
    {
      path: '/qr-code',
      component: () => import('./app/planograms/planogram-system/pages/planogram-system.vue')
    },
    {
      path: '/planogramas',
      component: () => import('@/core/components/app-layout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          component: () => import('./app/planograms/dashboard/pages/main/main-dashboard-page.vue'),

          meta: { requiresAuth: true }
        },
        {
          path: 'produtos-em-gondola',
          component: () => import('./app/planograms/stock-control/pages/auditing/auditing.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'parametrizacao-de-produtos',
          component: () =>
            import('./app/planograms/stock-control/pages/parameterization/parameterization.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'confirmar-execucao',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/confirm-execution/confirm-execution.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'verificar-execucao-em-loja',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/check-execution-planogram/check-execution.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'validar',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/validate-planogram/validate-planogram.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'qrcode',
          component: () =>
            import('./app/planograms/planogram-management/pages/qr-code/qr-code.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'historico',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/history-planogram/history-planogram.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'comentarios',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/comments-planogram/comments-planogram.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'visitas-aprovadas-recusadas',
          component: () =>
            import(
              './app/planograms/sheduled-visits/pages/approved-and-refused-visits/approved-and-refused-visits.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'visitas-solicitadas',
          component: () =>
            import('./app/planograms/sheduled-visits/pages/requested-visits/requested-visits.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'visitas-executadas',
          component: () =>
            import('./app/planograms/sheduled-visits/pages/executed-visits/executed-visits.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'cadastro-agencia',
          component: () =>
            import('./app/planograms/sheduled-visits/pages/agency-register/agency-register.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'visualizar',
          component: () =>
            import('./app/planograms/planogram-management/pages/view-planogram/view-planogram.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'novos-produtos',
          component: () =>
            import('./app/planograms/planogram-management/pages/new-products/new-products.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'criar',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/create-planogram/create-planogram.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'editar',
          component: () =>
            import('./app/planograms/planogram-management/pages/edit-planogram/edit-planogram.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'gerenciar',
          component: () =>
            import(
              './app/planograms/planogram-management/pages/manage-planograms/manage-planograms.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'notificacao',
          component: () => import('./app/planograms/notification/pages/main-notification-page.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'biblioteca-imagens',
          component: () =>
            import('./app/planograms/image-bank/pages/image-library/image-library.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'usuario',
          component: () => import('./app/planograms/user/pages/main/user-page.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'email-ruptura',
          component: () => import('./app/planograms/email-management/pages/email-management.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'controle-de-atividades',
          component: () =>
            import(
              './app/planograms/activity-monitoring/pages/activity-control/activity-control.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'analise',
          component: () =>
            import(
              './app/planograms/activity-monitoring/pages/planogram-analysis/planogram-analysis.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'banco-de-dados',
          component: () => import('./app/planograms/database/pages/database-page.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'acesso-mercadologico',
          component: () =>
            import('./app/planograms/market-structure/pages/market-access/market-access.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'empresa',
          component: () => import('./app/planograms/enterprise/enterprise-page.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'empresa/:companyId',
          component: () =>
            import('./app/planograms/companies/pages/main-company/main-company-page.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'empresa/:companyId/loja/:storeId',
          component: () =>
            import('./app/planograms/companies/pages/main-company/components/store/store.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'perfis-de-acesso',
          component: () => import('./app/planograms/access-profiles/main/access-profiles.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'permissoes/:companyId/:groupId/:groupName',
          component: () =>
            import('./app/planograms/access-profiles/permissions/user-permissions.vue'),
          meta: { requiresAuth: true }
        }
      ]
    },
    {
      path: '/trade',
      component: () => import('@/core/components/app-layout.vue'),
      redirect: '/trade/painel-de-desempenho',
      meta: { requiresAuth: true },
      children: [
        {
          path: 'painel-de-desempenho',
          component: () =>
            import('./app/trade/dashboard-trade/pages/dashboard/dashboard-trade.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'cadastro-de-oportunidades',
          component: () =>
            import(
              './app/trade/negotiation-center/pages/registration-opportuny/registration-opportuny.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'retail-media',
          component: () =>
            import('./app/trade/negotiation-center/pages/retail-media/retail-media.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'retail-media/:negotiationId',
          component: () =>
            import(
              './app/trade/negotiation-center/pages/retail-media/components/retail-media-negotiation.vue'
            ),
          meta: { requiresAuth: true }
        },

        {
          path: 'controle-de-negociacao',
          component: () =>
            import('./app/trade/monitoring-and-reporting/pages/trade-control/trade-control.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'validacao-de-execucao',
          component: () =>
            import(
              './app/trade/monitoring-and-reporting/pages/execution-validation/validate-execution.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'negociacao-de-espacos-fisicos',
          component: () =>
            import(
              './app/trade/negotiation-center/pages/negotiation-physical-spaces/negotiation-physical-spaces.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'negociacao-de-espacos-fisicos/criar-planta',
          component: () =>
            import(
              './app/trade/negotiation-center/pages/negotiation-physical-spaces/components/negotiation-physical-spaces-dashboard.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'relatorio-de-execucao',
          component: () =>
            import(
              './app/trade/monitoring-and-reporting/pages/execution-report/execution-report.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'gerenciar-contratos',
          component: () =>
            import(
              './app/trade/contracts-and-management/pages/contracts-management/contracts-management.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: '/trade/anexar-contrato',
          component: () =>
            import(
              './app/trade/contracts-and-management/pages/contracts-management/components/attach-contract.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: '/trade/contrato/:id',
          component: () =>
            import(
              './app/trade/contracts-and-management/pages/contracts-management/components/edit-contract.vue'
            ),
          meta: { requiresAuth: true }
        },
        {
          path: 'check-stand',
          component: () =>
            import('./app/trade/negotiation-center/pages/check-stand/check-stand.vue'),
          meta: { requiresAuth: true }
        }
      ]
    },
    {
      path: '/controle-validade',
      component: () => import('@/core/components/app-layout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          component: () =>
            import('./app/validity-control/dashboard/pages/dashboard-validity-control.vue'),
          meta: { requiresAuth: true }
        },
        {
          path: 'coleta-de-dados',
          component: () =>
            import('./app/validity-control/data-collection/pages/data-collection.vue'),

          meta: { requiresAuth: true }
        },
        {
          path: 'product-management',
          component: () =>
            import('./app/validity-control/product-management/pages/product-management.vue'),
          meta: { requiresAuth: true }
        }
      ]
    }
  ]
})

router.beforeEach(requiresAuth)
router.beforeEach(redirectIfIsAuthenticated)
router.beforeEach(redirectIfIsNotAuthorized)
