import type React from 'react'

declare global {
  interface JustChildren {
    children: React.ReactNode
  }

  interface WindComponent extends JustChildren {
    className?: string
  }

  type Prettify<T> = {
    [K in keyof T]: T[K]
  } & {}

  type ExcludeMethods<T, U extends keyof T = ''> = {
    [K in keyof T as T[K] extends Function ? (K extends U ? K : never) : K]: T[K]
  }

  type DeepExcludeMethods<T> = {
    [K in keyof T as T[K] extends Function ? never : K]: T[K] extends object
      ? ExcludeMethods<T[K]>
      : T[K]
  }

  type Mutable<Type> = {
    -readonly [Key in keyof Type]: Type[Key]
  }

  interface GlobalEventHandlersEventMap {
    loadplugin: CustomEvent<string>
    unselectcomponent: CustomEvent<never>
  }
}
