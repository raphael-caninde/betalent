export const formatFileSize = (sizeInBytes) => {
  const bytes = parseInt(sizeInBytes)
  const gb = bytes / (1024 * 1024 * 1024)
  const mb = bytes / (1024 * 1024)
  const kb = bytes / 1024

  if (gb >= 1) {
    return `${gb.toFixed(2)} GB`
  } else if (mb >= 1) {
    return `${mb.toFixed(2)} MB`
  } else {
    return `${kb.toFixed(2)} KB`
  }
}
