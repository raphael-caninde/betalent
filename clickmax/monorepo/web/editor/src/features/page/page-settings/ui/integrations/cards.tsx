import { GoogleAnalytics, GoogleTagManager, Meta, WhatsApp } from '@/shared/ui/icons'
import type { IntegrationCard } from '../../model/types'

export const cards: Array<IntegrationCard> = [
  {
    id: 'meta',
    label: 'Meta',
    icon: <Meta width={48} height={48} />,
    description: 'Facilita descoberta, otimiza engajamento e promove visibilidade.',
    isMain: true,
  },
  {
    id: 'googleAnalytics',
    label: 'Google Analytics',
    icon: <GoogleAnalytics width={48} height={48} />,
    description: 'Facilita descoberta, otimiza engajamento e promove visibilidade.',
    isMain: true,
  },
  {
    id: 'googleTagManager',
    label: 'Google Tag Manager',
    icon: <GoogleTagManager width={48} height={48} />,
    description: 'Facilita descoberta, otimiza engajamento e promove visibilidade.',
    isMain: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: <WhatsApp width={48} height={48} />,
    description: 'Facilita descoberta, otimiza engajamento e promove visibilidade.',
    isMain: false,
  },
]
