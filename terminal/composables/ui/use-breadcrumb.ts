import { useRoute } from 'vue-router'

export function useBreadcrumb() {
  const route = useRoute()
  const breadcrumbs = route.meta.breadcrumb || []
  const workspace = route.params.workspace as string

  // Adiciona o workspace aos links dos breadcrumbs
  return breadcrumbs.map((item: any) => ({
    ...item,
    to: workspace && item.to ? `/${workspace}${item.to}` : item.to,
  }))
}
