import type { Plugin } from 'avvio/index.js'
import closeWithGrace, { type CloseWithGraceCallback } from 'close-with-grace'
import type { HermesWorkers } from './util/types.js'

export const closePlugin: Plugin<void, HermesWorkers> = async (instance) => {
  // Delay is the number of milliseconds for the graceful close to finish
  const closeListeners = closeWithGrace({ delay: 500 }, (({ err }, cb) => {
    if (err) {
      instance.log.error(err)
    }

    instance.close(cb)
  }) as CloseWithGraceCallback)

  // Cancelling the close listeners
  instance.onClose(async () => {
    closeListeners.uninstall()
  })

  // Closing the listeners before the process exits
  process.on('beforeExit', () => {
    closeListeners.close()
  })
}
