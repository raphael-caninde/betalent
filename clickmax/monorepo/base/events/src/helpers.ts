import {
  type ObjectOptions,
  type TObject,
  type TProperties,
  type TSchema,
  Type,
} from '@sinclair/typebox'
import { kClickMaxEvent } from './symbols.js'
import type { EventHandler, Named } from './types.js'

/**
 * Cria uma listener para um evento
 *
 * @example
 *
 * ```ts
 * const IoPaySellerListener = listener(IoPaySeller, async (ctx: Context, data) => {
 *   await ctx.paymentsServices.seller.updateSellerStatusByExternalId(data.id, data.status === 'enabled');
 * });
 * ```
 *
 * @template C Contexto para os event handlers
 */
export function listener<const E extends Named<TSchema>, const C>(
  name: E,
  handler: EventHandler<E, C>,
): Named<EventHandler<E, C>, E[typeof kClickMaxEvent]> {
  const named = handler as Named<EventHandler<E, C>>
  named[kClickMaxEvent] = name[kClickMaxEvent]
  return named
}

/**
 * Cria um objeto de evento.
 *
 * **Nomes de eventos devem seguir o padrão `namespace.vX`, onde `namespace` é o nome do evento e `X` é a versão do evento.**
 *
 * @example
 *
 * ```ts
 * const IoPaySeller = event('iopay.seller.v1', {
 *   id: Type.String(),
 *   status: Type.Union([
 *     Type.Literal('pending'),
 *     Type.Literal('active'),
 *     Type.Literal('enabled'),
 *     Type.Literal('denied'),
 *     Type.Literal('deleted'),
 *     Type.Literal('disabled')
 *   ])
 * });
 * ```
 */
export function event<
  const E extends `${string}.${string}${`.${string}` | ''}${`.${string}` | ''}.v${number}`,
  const T extends TProperties,
>(name: E, schema: T, options?: ObjectOptions): Named<TObject<T>, E> {
  const object = Type.Object(schema, options) as Named<TObject<T>, E>
  object[kClickMaxEvent] = name
  return object
}
