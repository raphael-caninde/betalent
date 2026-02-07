export interface SdkFactoryOptions {
  /** @example 'Hermes' */
  title: string

  /** @example `__dirname` */
  dirname: string

  /** @default 'generated' */
  targetDir?: string
}
