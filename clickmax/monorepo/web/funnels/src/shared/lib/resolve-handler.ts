export async function resolveHandler(
  handler: () => Promise<{ success: boolean }>,
  onResolve: (resolve?: boolean) => void,
) {
  const { success } = await handler()
  if (!success) return
  return onResolve(success)
}
