/**
 * Only asserts types at compile time.
 *
 * @internal
 */
export function assertType<
  X,
  Y,
  R = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false,
>(_: R extends true ? true : 'Type mismatch') {}
