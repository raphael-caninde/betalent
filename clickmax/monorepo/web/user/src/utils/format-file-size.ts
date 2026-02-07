export const formatFileSize = (sizeInBytes: string | number) => {
  const sizeInBytesString = sizeInBytes.toString()
  const bytes = Number.parseInt(sizeInBytesString, 10)
  const gb = bytes / (1024 * 1024 * 1024)
  const mb = bytes / (1024 * 1024)
  const kb = bytes / 1024

  if (gb >= 1) {
    return `${gb.toFixed(2)} GB`
  }
  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`
  }
  return `${kb.toFixed(2)} KB`
}
