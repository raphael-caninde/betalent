import Route from '@ioc:Adonis/Core/Route'
Route.group(() => {
  Route.resource('login', 'Auth/Controller').only(['store'])

  Route.resource('password/forgot', 'Password/Forgot/Controller').only(['index', 'store'])

  Route.resource('generate/token', 'Auth/GenerateToken/Controller').only(['store'])

  Route.resource('token/login', 'Auth/TokenLogin/Controller').only(['store'])

  Route.resource('prices', 'Price/Controller').only(['index'])

  Route.resource('signup', 'Signup/Controller').only(['store'])

  Route.resource('teams', 'Teams/Controller').only(['index'])

  Route.resource('/cart', 'ClientCart/Controller').only(['index', 'store'])

  Route.group(() => {
    Route.resource('/tags', 'Tags/Controller').only(['index'])
  })
    .prefix('/filters')
    .namespace('App/Controllers/Http/ApiV2/Public/Filters')
    .as('filters')
  Route.group(() => {
    Route.resource('events', 'Events/Controller').only(['index'])

    Route.resource('events/dates', 'Events/Dates/Controller').only(['index'])

    Route.resource('logo', 'Logo/Controller').only(['index', 'store'])

    Route.resource('prices', 'Price/Controller').only(['index']).as('platform.prices')
    Route.resource('/filters/tags', 'Filters/Tags/Controller').only(['index'])
    Route.resource('/filters/cameras', 'Filters/Cameras/Controller').only(['index'])
    Route.resource('images', 'Images/Controller').only(['index', 'show'])
    Route.group(() => {
      Route.resource('gallery', 'Images/Controller').only(['index', 'show'])
    })
      .prefix('/events')
      .namespace('App/Controllers/Http/ApiV2/Public/Teams/Events')
      .as('teams')
  })
    .prefix('/teams/:teamSlug')
    .namespace('App/Controllers/Http/ApiV2/Public/Teams')
    .as('teams')

  Route.group(() => {
    Route.get('/details/:slug', 'Controller.show').as('details')
    Route.get('/possell', 'PosSell/Controller.index').as('possell')
    Route.resource('/', 'Controller').only(['index']).as('list')
  })
    .prefix('/products')
    .namespace('App/Controllers/Http/ApiV2/Public/Products')
    .as('products')
  Route.resource('images', 'Images/Controller').only(['index', 'show'])
})
  .prefix('v2')
  .namespace('App/Controllers/Http/ApiV2/Public')
  .as('ApiV2')
  .where('id', Route.matchers.number())

Route.group(() => {
  Route.resource('/orders/:orderId/details', 'Orders/Details/Controller').only(['index'])
  Route.resource('/orders/:orderId/payment', 'Orders/Payment/Controller').only(['index'])
  Route.resource('orders', 'Orders/Controller').only(['index', 'show'])
  Route.resource('download', 'Download/Controller').only(['show'])
  Route.group(() => {
    Route.resource('stepOne', 'StepOne/Controller').only(['store'])
    Route.resource('stepTwo', 'StepTwo/Controller').only(['store'])
  })
    .prefix('checkout')
    .namespace('App/Controllers/Http/ApiV2/Private/Checkout')
    .as('checkout')
  Route.group(() => {
    Route.resource('stepOne', 'StepOne/Controller').only(['store'])
    Route.resource('stepTwo', 'StepTwo/Controller').only(['store'])
  })
    .prefix('physical/checkout')
    .namespace('App/Controllers/Http/ApiV2/Private/PhysicalCheckout')
    .as('physicalCheckout')
  Route.group(() => {
    Route.resource('/', 'Controller').only(['index', 'store'])
    Route.resource('/address', 'Address/Controller').only(['index', 'store'])
  })
    .prefix('/profile')
    .namespace('App/Controllers/Http/ApiV2/Private/Profile')
    .as('profile')
  Route.post('products/upload/image', 'Products/UploadImage/Controller.store').as('uploadImage')
})
  .prefix('v2')
  .namespace('App/Controllers/Http/ApiV2/Private')
  .as('ApiV2')
  .middleware('auth:api')
  .where('id', Route.matchers.number())
