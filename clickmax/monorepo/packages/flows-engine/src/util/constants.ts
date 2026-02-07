import type { JobType } from 'bullmq'

/** Jobs que podem ser cancelados pois não foram executados ainda */
export const CANCELLABLE_JOB_TYPES = [
  // 'active', - Job em execução e só esperar terminar
  // 'completed' - Já terminou
  'delayed',
  // 'failed', - Falhou
  'paused',
  'prioritized',
  'repeat',
  'wait',
  'waiting',
  'waiting-children',
] as const satisfies JobType[]
