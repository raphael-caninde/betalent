import type { FastifyTypeRequest } from '@clickmax/api-utils'

export function allowExceedingRateLimit(req: FastifyTypeRequest) {
  return req.server.hasInternalHeader(req) || isHighRateRoute(req) || !!req.session.user
}

function isHighRateRoute(req: FastifyTypeRequest) {
  return (
    req.url.startsWith('/custom-checkout') ||
    (req.url.startsWith('/checkout/offer') && req.method === 'GET') ||
    (req.url.startsWith('/checkout/offer/status') && req.method === 'GET') ||
    (req.url.startsWith('/-/queues') && req.method === 'GET')
  )
}
