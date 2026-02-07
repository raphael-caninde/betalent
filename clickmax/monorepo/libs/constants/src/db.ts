export const Db = {
  /**
   * Postgres não suporta mais de 65535 parâmetros em uma query
   */
  getBatchColumnsInsert(columns: number) {
    return 2 ** 16 / columns - 1
  },

  /**
   * Opções do redis requeridas pelo core
   */
  DefaultRedisOptions: {
    // Workers pedem uma configuração diferente
    // https://docs.bullmq.io/guide/going-to-production#maxretriesperrequest
    maxRetriesPerRequest: null,
    // falha rapidamente caso o redis esteja fora do ar
    enableOfflineQueue: false,
    // retry com backoff exponencial
    retryStrategy(times: number) {
      if (times < 1) {
        return 1000
      }

      // Calculate delay using a combination of baseDelay and a multiplier
      // The multiplier grows faster than linear but not as steep as exponential
      return Math.round(Math.min(1000 * times ** 1.11, 20000))
    },
  } as const,
}
