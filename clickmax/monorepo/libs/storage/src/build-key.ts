import urlJoin from 'url-join'

/**
 * From an array of strings, builds a key for the S3 bucket.
 * If the key starts with the CloudFront URL, it will be removed.
 */
export function buildKey(cloudfrontUrl: string, args: (string | string[])[]): string {
  const url = urlJoin(args.flat())
  const length = url.length

  let start = 0
  let end = length

  //  Slices up to the CloudFront URL if it exists
  if (url.startsWith(cloudfrontUrl, start)) {
    start += cloudfrontUrl.length
  }

  // handle cloudfrontUrl with and without trailing slash
  while (url[start] === '/') {
    start += 1
  }

  // urlJoin removes leading slashes, no need to check here
  if (url[end - 1] === '/') {
    end -= 1
  }

  // If any pointer has changed, return the sliced URL
  if (start !== 0 || end !== length) {
    return url.slice(start, end)
  }

  // If the URL is unchanged, return it as is
  return url
}
