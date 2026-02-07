import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  Route.resource('/payments', 'Payment/Controller').only(['store'])
})
  .prefix('webhooks')
  .as('webhooks')
  .namespace('App/Controllers/Http/Webhooks')
