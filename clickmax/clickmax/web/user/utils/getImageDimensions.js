export function getImageDimensions (file, error) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = function () {
      resolve({ width: img.width, height: img.height })
      URL.revokeObjectURL(objectUrl)
    }

    img.onerror = function () {
      reject(new Error(error))
      URL.revokeObjectURL(objectUrl)
    }

    img.src = objectUrl
  })
}
