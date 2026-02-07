//@ts-nocheck
// Fake file used to bypass orval mutator generation

export async function mutator<T>(
  _config: AxiosRequestConfig,
  _options?: AxiosRequestConfig,
): Promise<T> {
  throw new Error('Mutator not implemented')
}
