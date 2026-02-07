import { computed, type Ref } from 'vue'

import ExhibitorComponent from '@/core/components/gondola/gondola-component/exhibitor-component.vue'
import FrozenIslandComponent from '@/core/components/gondola/gondola-component/frozen-island-component.vue'
import GondolaDesktopComponent from '@/core/components/gondola/gondola-component/gondola-desktop-component.vue'
import HorizontalFreezerComponent from '@/core/components/gondola/gondola-component/horizontal-freezer-component.vue'
import PalletRackComponent from '@/core/components/gondola/gondola-component/pallet-rack-component.vue'
import RackComponent from '@/core/components/gondola/gondola-component/rack-component.vue'
import RefrigeratorComponent from '@/core/components/gondola/gondola-component/refrigerator-component.vue'
import VerticalFreezerComponent from '@/core/components/gondola/gondola-component/vertical-freezer-component.vue'
import type { FixtureType } from '@/core/infra/service/planograms-service'
const mapComponents = {
  GONDOLA: { component: GondolaDesktopComponent, name: 'GondolaDesktopComponent' },
  UPRIGHT_FREEZER: { component: VerticalFreezerComponent, name: 'VerticalFreezerComponent' },
  CHEST_FREEZER: { component: HorizontalFreezerComponent, name: 'HorizontalFreezerComponent' },
  EXHIBITOR: { component: ExhibitorComponent, name: 'ExhibitorComponent' },
  REFRIGERATOR: { component: RefrigeratorComponent, name: 'RefrigeratorComponent' },
  FROZEN_ISLAND: { component: FrozenIslandComponent, name: 'FrozenIslandComponent' },
  PALLET_RACK: { component: PalletRackComponent, name: 'PalletRackComponent' },
  RACK: { component: RackComponent, name: 'RackComponent' }
} as const

export function useFixtureComponent(type: Ref<FixtureType | undefined>) {
  const CurrentComponent = computed(() => {
    return mapComponents[(type.value as keyof typeof mapComponents) ?? 'GONDOLA'].component
  })

  const keepAliveInclude = Object.values(mapComponents)
    .map((component) => component.name)
    .filter(Boolean)

  return { CurrentComponent, keepAliveInclude }
}
