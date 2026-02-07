import * as Icons from '@/shared/ui/icons'

export enum Visibility {
  visible = 'visible',
  'visible-only-desktop' = 'visible-only-desktop',
  'visible-only-mobile-portrait' = 'visible-only-mobile-portrait',
  'not-visible' = 'not-visible',
}

export function getCurrentVisibility(classes: Array<string>) {
  const visibilities = Object.values(Visibility)

  const current = (classes as Array<Visibility>).find((className) =>
    visibilities.includes(className),
  )

  return current || Visibility.visible
}

export const visibilityOptions: Array<{
  icon: React.JSX.Element
  id: Visibility
  label: string
}> = [
  {
    icon: <Icons.MobileAndDesktop />,
    id: Visibility.visible,
    label: 'Desktop e Mobile',
  },
  {
    icon: <Icons.Desktop />,
    id: Visibility['visible-only-desktop'],
    label: 'Apenas desktop',
  },
  {
    icon: <Icons.Mobile />,
    id: Visibility['visible-only-mobile-portrait'],
    label: 'Apenas mobile',
  },
  {
    icon: <Icons.EyeHidden />,
    id: Visibility['not-visible'],
    label: 'Esconder',
  },
]
