import { useTranslations } from 'next-intl'

export const integrationsData = {
  In: [
    {
      order: 1,
      name: 'Hotmart',
      type: 'hotmart',
    },
    {
      order: 2,
      name: 'Ticto',
      type: 'ticto',
    },
    {
      order: 3,
      name: 'Kiwify',
      type: 'kiwify',
    },
    {
      order: 4,
      name: 'Eduzz',
      type: 'eduzz',
    },
    {
      order: 5,
      name: 'Monetizze',
      type: 'monetizze',
    },
    {
      order: 6,
      name: 'Pagar.me',
      type: 'pagarme',
    },
    {
      order: 7,
      name: 'Perfect Pay',
      type: 'perfectpay',
    },
    {
      order: 8,
      name: 'Vunel',
      type: 'vunel',
    },
    {
      order: 9,
      name: 'Manychat',
      type: 'manychat',
    },
    {
      order: 10,
      name: 'Yampi',
      type: 'yampi',
    },
    {
      order: 11,
      name: 'Stripe',
      type: 'stripe',
    },
    {
      order: 12,
      name: 'Active Campaign',
      type: 'activecampaign',
    },
  ],
  Out: [
    {
      order: 1,
      name: 'Zapier',
      type: 'zapier',
    },
    {
      order: 2,
      name: 'Make',
      type: 'make',
    },
    {
      order: 3,
      name: 'Piperun',
      type: 'piperun',
    },
    {
      order: 4,
      name: 'Circle',
      type: 'circle',
    },
    {
      order: 5,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'PAGE_DELETED',
    },
    {
      order: 6,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'PAGE_EDITED',
    },
    {
      order: 7,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'PROJECT_CREATED',
    },
    {
      order: 8,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'PROJECT_DELETED',
    },
    {
      order: 9,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'PROJECT_EDITED',
    },
    {
      order: 10,
      name: 'Clickmax',
      type: 'clickmax',
      event: 'LEAD_CREATED',
    },
    {
      order: 11,
      name: 'Nota do Infoprodutor',
      type: 'notadoinfoprodutor',
    },
    {
      order: 12,
      name: 'Plataforma Nibo',
      type: 'nibo',
    },
    {
      order: 13,
      name: 'Google Sheets',
      type: 'googlesheets',
    },
    {
      order: 14,
      name: 'JivoChat',
      type: 'jivochat',
    },
    {
      order: 15,
      name: 'Zendesk',
      type: 'zendesk',
    },
    {
      order: 16,
      name: 'Intercom',
      type: 'intercom',
    },
    {
      order: 17,
      name: 'Zoom Webinar',
      type: 'zoomwebinar',
    },
    {
      order: 18,
      name: 'HubSpot',
      type: 'hubspot',
    },
    {
      order: 19,
      name: 'Pipedrive',
      type: 'pipedrive',
    },
    {
      order: 20,
      name: 'RD Station',
      type: 'rdstation',
    },
    {
      order: 21,
      name: 'Calendly',
      type: 'calendly',
    },
    {
      order: 22,
      name: 'Shopify',
      type: 'shopify',
    },
    {
      order: 23,
      name: 'WooCommerce',
      type: 'woocommerce',
    },
    {
      order: 24,
      name: 'Dropbox',
      type: 'dropbox',
    },
    {
      order: 25,
      name: 'Drive',
      type: 'drive',
    },
    {
      order: 26,
      name: 'Slack',
      type: 'slack',
    },
    {
      order: 27,
      name: 'Discord',
      type: 'discord',
    },
    {
      order: 28,
      name: 'Basecamp',
      type: 'basecamp',
    },
    {
      order: 29,
      name: 'Notion',
      type: 'notion',
    },
    {
      order: 30,
      name: 'Eventbrite',
      type: 'eventbrite',
    },
    {
      order: 31,
      name: 'QuickBooks',
      type: 'quickbooks',
    },
    {
      order: 32,
      name: 'Active Campaign',
      type: 'activecampaignout',
    },
  ],
}

export const useActionsData = () => {
  const t = useTranslations('CreateIntegration.Form')

  const actionsData = [
    { name: t('SALE_MADE'), value: 'SALE_MADE' },
    { name: t('SALE_CANCELLED'), value: 'SALE_CANCELLED' },
    { name: t('ABANDONED_CART'), value: 'ABANDONED_CART' },
    { name: t('REFUSED_CARD'), value: 'REFUSED_CARD' },
    { name: t('PIX_OR_BOLETO_EXPIRED_OR_OVERDUE'), value: 'PIX_OR_BOLETO_EXPIRED_OR_OVERDUE' },
    { name: t('REFUND_MADE'), value: 'REFUND_MADE' },
    { name: t('SUBSCRIPTION_CANCELLED'), value: 'SUBSCRIPTION_CANCELLED' },
    { name: t('TAG_ADDED'), value: 'TAG_ADDED' },
    { name: t('TAG_REMOVED'), value: 'TAG_REMOVED' },
    { name: t('FUNNEL_CREATED'), value: 'FUNNEL_CREATED' },
    { name: t('FUNNEL_DELETED'), value: 'FUNNEL_DELETED' },
    { name: t('FUNNEL_EDITED'), value: 'FUNNEL_EDITED' },
    { name: t('LEAD_CREATED'), value: 'LEAD_CREATED' },
    { name: t('PAGE_CREATED'), value: 'PAGE_CREATED' },
    { name: t('PAGE_DELETED'), value: 'PAGE_DELETED' },
    { name: t('PAGE_EDITED'), value: 'PAGE_EDITED' },
    { name: t('PROJECT_CREATED'), value: 'PROJECT_CREATED' },
    { name: t('PROJECT_DELETED'), value: 'PROJECT_DELETED' },
    { name: t('PROJECT_EDITED'), value: 'PROJECT_EDITED' },
  ]

  return { actionsData }
}

export const integrationCircle = [
  { name: 'Zapier', value: 'zapier' },
  { name: 'Make', value: 'make' },
]

export const integrationToPiperun = [{ name: 'Zapier', value: 'zapier' }]

export const useActionsActiveCampaignData = () => {
  const t = useTranslations('CreateIntegration.Form')

  const actionsActiveCampaignData = [
    { name: t('TAG_ADDED'), value: 'TAG_ADDED' },
    { name: t('TAG_REMOVED'), value: 'TAG_REMOVED' },
    { name: t('LEAD_CREATED'), value: 'LEAD_CREATED' },
  ]

  return { actionsActiveCampaignData }
}
