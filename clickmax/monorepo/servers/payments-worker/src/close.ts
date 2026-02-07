import { tp } from '@clickmax/api-utils'
import closeWithGrace, { type CloseWithGraceCallback } from 'close-with-grace'

export const closePlugin = tp(async (app) => {
  // Delay is the number of milliseconds for the graceful close to finish
  const closeListeners = closeWithGrace({ delay: 500 }, (({ err }, cb) => {
    if (err) {
      app.log.error(err)
    }

    app.close(cb)
  }) as CloseWithGraceCallback)

  // Cancelling the close listeners
  app.addHook('onClose', async () => {
    closeListeners.uninstall()
  })

  // Closing the listeners before the process exits
  process.on('beforeExit', () => {
    closeListeners.close()
  })
})
