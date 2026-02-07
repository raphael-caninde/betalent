declare module '@ioc:Adonis/Core/Validator' {
  type UniqueOrSame = { table: string; column: string }
  type IsCpfCnpj = { cpf: boolean | null; cnpj: boolean | null }

  interface Rules {
    uniqueOrSame(options: UniqueOrSame): Rule
    toUpperCase(): Rule
    isCpfCnpj(options: IsCpfCnpj): Rule
  }
}
