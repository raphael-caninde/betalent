export interface BreadcrumbItem {
  label: string
  to: string
}

declare module '#app' {
  interface PageMeta {
    breadcrumb?: BreadcrumbItem[]
  }
}

export {}
