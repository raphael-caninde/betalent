export function getImageDimensionsFromFile(file: File) {
  const image = new Image()

  let width = 0
  let height = 0

  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    image.onload = () => {
      width = image.width
      height = image.height

      resolve({ width, height })
    }

    image.onerror = () => reject()

    const url = URL.createObjectURL(file)
    image.src = url
  })
}

/**
 *
 * @param size current size (in bytes)
 * @param max max size (in mb)
 */
export function fileSizeExceeded(size: number, max: number) {
  return size / 1024 ** 2 > max
}

export const getFileNameFromUrl = (url: string) =>
  url.substring(url.lastIndexOf('/') + 1, url.lastIndexOf('.'))
