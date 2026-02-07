import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  Route.post('purchase-approved', 'WebhooksController.purchaseApproved')
  Route.post('purchase-refunded', 'WebhooksController.purchaseRefunded')
  Route.post('purchase-protested', 'WebhooksController.purchaseProtested')
  Route.post('purchase-chargeback', 'WebhooksController.purchaseChargeback')
  Route.post('purchase-delayed', 'WebhooksController.purchaseDelayed')
})
  .middleware('hotmart-webhook')
  .prefix('webhooks')

Route.group(() => {
  Route.resource('whatsapp', 'Webhooks/Whatsapp/Controller').only(['index', 'store'])
})
