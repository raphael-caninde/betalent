const normalizeSrc = (src: string): { baseUrl: string; path: string } => {
  const urlPattern = /^(https?:\/\/[^/]+\/)(.*)$/
  const match = src.match(urlPattern)
  if (match) {
    return {
      baseUrl: match[1]!,
      path: match[2]!.startsWith('/') ? match[2]!.slice(1) : match[2]!,
    }
  }
  return { baseUrl: '', path: src.startsWith('/') ? src.slice(1) : src }
}

export function thumbnailCloudflareLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}) {
  if (process.env.NODE_ENV === 'development') {
    return src
  }

  const params = [`width=${width}`]
  if (quality) {
    params.push(`quality=${quality}`)
  }
  const paramsString = params.join(',')
  const { baseUrl, path } = normalizeSrc(src)
  return `${baseUrl}cdn-cgi/image/${paramsString}/${path}`
}
