export const MutatorCode = /* ts */ `
  async function mutator<T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> {
    const response = await axios.request({
      validateStatus: (status) => status >= 200 && status < 300,
      ...config,
      ...options,
    })

    return response.data
  }
`.trim()
