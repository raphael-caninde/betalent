import type { Select } from '@/shared/ui/select'

declare global {
  type DeepPartial<T> = T extends object
    ? T extends infer O
      ? { [P in keyof O]?: DeepPartial<O[P]> }
      : never
    : T

  type DeepPartialStep<T> = T extends (infer U)[]
    ? DeepPartialStep<U>[]
    : T extends object
      ? {
          [P in keyof T]?: P extends 'input'
            ? T[P] extends object
              ? Partial<T[P]>
              : unknown
            : DeepPartialStep<T[P]>
        }
      : T

  type OptionalStep<T> = T extends { id: infer U; type: infer V }
    ? {
        id: U
        type: V
      } & DeepPartialStep<Omit<T, 'id' | 'type'>>
    : never

  type TerminalKeysOf<T extends Record<string, unknown>, Parent extends string = ''> = {
    [K in keyof T]: K extends string
      ? T[K] extends string
        ? `${Parent}${K}`
        : T[K] extends Record<string, unknown>
          ? TerminalKeysOf<T[K], `${Parent}${K}.`>
          : never
      : never
  }[keyof T]

  type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> }

  type OverrideSelect<
    TDataOnChange,
    TData = string,
    WithNew extends boolean = false,
    TSelect = typeof Select,
  > = Omit<React.ComponentPropsWithoutRef<TSelect>, 'onValueChange' | 'value' | 'defaultValue'> &
    (WithNew extends true
      ? { onValueChange(data: TDataOnChange | 'new'): void }
      : { onValueChange(data: TDataOnChange): void }) &
    ({ value: TData; defaultValue?: TData } | { value?: TData; defaultValue: TData })

  type PickPartial<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

  type Tail<T> = T extends [infer _, ...infer TTail] ? TTail : never
  type StaticTypeMap<M, K extends unknown[], V extends unknown[]> = K[0] extends M
    ? V[0]
    : V extends [infer _, ...infer RV]
      ? StaticTypeMap<M, Tail<K>, RV>
      : never
}

export const LeadAttributes = [
  { field: 'name', label: 'Nome' },
  { field: 'email', label: 'E-mail' },
  { field: 'telephone', label: 'Telefone' },
  { field: 'address', label: 'Endereço' },
  { field: 'birthday', label: 'Aniversário' },
  { field: 'city', label: 'Cidade' },
  { field: 'genderIdentity', label: 'Gênero' },
  { field: 'language', label: 'Linguagem' },
  { field: 'profession', label: 'Profissão' },
  { field: 'state', label: 'Estado' },
  { field: 'whatsappNumber', label: 'Número de Whatsapp' },
]
