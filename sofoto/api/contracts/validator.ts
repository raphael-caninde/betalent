declare module '@ioc:Adonis/Core/Validator' {
  type UniqueOrSame = { table: string; column: string }

  interface UniqueImage extends DbRowCheckOptions {
    customFieldPath: Array<string>
    customFieldPrefix: string
  }

  interface ExistsOrIgnore extends DbRowCheckOptions {
    ignore: string
  }

  interface ExistsInRefs extends DbRowCheckOptions {
    ref: string
  }

  interface Rules {
    toUpperCase(): Rule
    toLowerCase(): Rule
    search(): Rule
    existsOrIgnore(options: ExistsOrIgnore): Rule
    uniqueImage(options: UniqueImage): Rule
    uniqueOrSame(options: UniqueOrSame): Rule
    existsInRefs(options: ExistsInRefs): Rule
  }
}
