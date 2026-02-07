export {}

declare global {
  interface ChildrenOnly {
    children: React.ReactNode
  }

  interface WindComponent extends ChildrenOnly {
    className?: string
  }

  type DeepPartial<T> = {
    [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K]
  }
}
