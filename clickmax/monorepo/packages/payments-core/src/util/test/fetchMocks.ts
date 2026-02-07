import fetchMock from 'fetch-mock'

export const fetch = {
  mockReturnValueOnceGetRoute: (url: string, response: any) => {
    fetchMock.getOnce(url, response)
    return fetch
  },
  mockReturnValueOncePostRoute: (url: string, response: any) => {
    fetchMock.postOnce(url, response)
    return fetch
  },
}
