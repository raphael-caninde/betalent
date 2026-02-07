export function delay(callback: () => void, timeout: number): void {
  setTimeout(callback, timeout)
}

export function clearableDelay(callback: () => unknown, timeout: number): () => void {
  const timeHandle = setTimeout(callback, timeout)

  return () => clearTimeout(timeHandle)
}

export function delayRemoveSheet(callback: () => void) {
  delay(callback, Delay.RemoveSheet)
}

export const Delay = {
  AutoSaveEditor: 300,
  AutoSaveWorkflow: 1500,
  RemoveSheet: 300,
  RefreshQRCode: 20_000,
  DebounceTyping: 750,
}
