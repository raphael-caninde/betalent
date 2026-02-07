import type { FastifyInstance } from 'fastify'
import QRCode from 'qrcode'

export async function generatePixQRCode(pixCode: string, log: FastifyInstance['log']) {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(pixCode, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 2,
      scale: 3,
    })

    return qrCodeDataUrl
  } catch (error) {
    log.error(error, 'Error generating QR Code:')
    return
  }
}
