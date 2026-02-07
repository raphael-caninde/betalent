import type { JobToCreate } from './types.js'

export function roundToTwo(num: number) {
  //@ts-expect-error - https://stackoverflow.com/a/18358056
  return +`${Math.round(`${num}e+2`)}e-2`
}

/**
 * Conta quantos jobs serão criados para cada tipo de job.
 */
export function countJobs(jobsToCreate: JobToCreate[]) {
  let enqueuedJobs = 0
  let enqueued = 0
  let scheduledJobs = 0
  let scheduled = 0

  for (const newJob of jobsToCreate) {
    if (newJob.opts.delay) {
      scheduledJobs++
      scheduled += newJob.data.instanceIds.length
    } else {
      enqueuedJobs++
      enqueued += newJob.data.instanceIds.length
    }
  }

  return { scheduledJobs, scheduled, enqueuedJobs, enqueued }
}
