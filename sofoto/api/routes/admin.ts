import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  Route.resource('login', 'Auth/Controller').only(['store'])

  Route.resource('password/forgot', 'Password/Forgot/Controller').only(['index', 'store'])
})
  .prefix('v1')
  .namespace('App/Controllers/Http/ApiV1/Public')
  .as('ApiV1')
  .where('id', Route.matchers.number())

Route.group(() => {
  Route.resource('clients', 'Clients/Controller').apiOnly()
  Route.resource('clients/verify', 'Clients/Verify/Controller').only(['index'])
  Route.resource('clients/:clientId/orders', 'Clients/Orders/Controller')
    .only(['index'])
    .where('clientId', Route.matchers.number())

  Route.resource('teams', 'Teams/Controller')
    .apiOnly()
    .where('id', /^([0-9])+$|^(my)$/)

  Route.group(() => {
    Route.resource('image-groups', 'ImageGroups/Controller').only(['index'])
    Route.resource('image-groups/:group/tags', 'ImageGroups/Tags/Controller').only(['index'])
    Route.resource('watermarks', 'Watermarks/Controller').only(['index', 'store'])
    Route.resource('watermarks/signed', 'Watermarks/Signed/Controller').only(['index', 'store'])
    Route.resource('/dashboard', 'Dashboard/Controller').only(['index'])
    Route.resource('/mercadopago', 'MercadoPagoConfigure/Controller').only(['store'])
    Route.resource('/mercadopago/accesstoken', 'MercadoPagoConfigure/AccessToken/Controller').only([
      'store',
    ])
    Route.resource('pricing', 'Pricing/Controller')

    Route.resource('retrieve', 'Watermarks/Retrieve/Controller').only(['index'])

    Route.resource('logo', 'Logo/Controller').only(['index', 'store'])

    Route.resource('tags', 'Tags/Controller').only(['index', 'store', 'destroy'])

    Route.resource('orders', 'Orders/Controller').only(['index'])

    Route.resource('users', 'Users/Controller')
      .apiOnly()
      .where('id', /^([0-9])+$|^(me)$/)
    Route.resource('/activate/users', 'Users/Activate/Controller').only(['update'])
    Route.resource('/images/tags', 'Images/Tags/Controller').only(['store'])
    Route.resource('events', 'Events/Controller')
    Route.resource('/filters/tags', 'Filters/Tags/Controller').only(['index'])
    Route.resource('/filters/users', 'Filters/Users/Controller').only(['index'])

    Route.group(() => {
      Route.resource('images', 'Images/Controller').only(['index', 'store', 'destroy'])

      Route.resource('images/signed', 'Images/Signed/Controller').only(['index'])

      Route.resource('images/groups', 'Images/Groups/Controller').only(['store'])
      Route.group(() => {
        Route.resource('append', 'Append/Controller').only(['store'])
      })
        .prefix('images/groups/:groupId')
        .namespace('App/Controllers/Http/ApiV1/Private/Teams/Events/Images/Groups')
        .as('groups')
        .where('groupId', Route.matchers.uuid())

      Route.group(() => {
        Route.resource('groups/unmount', 'Groups/Unmount/Controller').only(['store'])

        Route.resource('tags', 'Tags/Controller').only(['store'])
      })
        .prefix('images/:imageId')
        .namespace('App/Controllers/Http/ApiV1/Private/Teams/Events/Images')
        .as('images')
        .where('imageId', Route.matchers.number())

      Route.resource('/publish', 'Publish/Controller').only(['store'])
      Route.resource('/remove-cache', 'Cache/Controller').only(['store'])
      Route.resource('/fast-uploader/images', 'FastUploader/Images/Controller').only(['store'])
      Route.resource('/free-uploader/images', 'FreeUpload/Images/Controller').only(['store'])
      Route.resource('/free-uploader/images/signed', 'FreeUpload/Images/Signed/Controller').only([
        'index',
      ])
      Route.resource('/report', 'Report/Controller').only(['index'])
      Route.resource('/autogrouper', 'AutoGrouper/Controller').only(['store'])
    })
      .prefix('events/:eventId')
      .namespace('App/Controllers/Http/ApiV1/Private/Teams/Events')
      .as('events')
      .where('eventId', Route.matchers.number())

    Route.resource('verify-tags', 'VerifyTags/Controller').only(['store'])

    Route.resource('interbank', 'InterBankConfigure/Controller').only(['store', 'index'])
  })
    .prefix('teams/:teamId')
    .namespace('App/Controllers/Http/ApiV1/Private/Teams')
    .as('teams')
    .where('teamId', /^([0-9])+$|^(my)$/)

  Route.resource('orders', 'Orders/Controller')
  Route.group(() => {
    Route.resource('delivered', 'Delivered/Controller').only(['store'])
    Route.resource('copyImages', 'CopyImages/Controller').only(['index'])
    Route.resource('groupImages', 'GroupImages/Controller').only(['index'])
    Route.resource('images', 'Images/Controller').only(['index'])
    Route.resource('products', 'Products/Controller').only(['index'])
    Route.resource('products/image', 'Products/Image/Controller').only(['store'])
    Route.resource('/payment', 'Payment/Controller').only(['index'])
    Route.group(() => {
      Route.resource('treated/signed', 'Treated/Signed/Controller').only(['index'])
      Route.resource('treated', 'Treated/Controller').only(['store'])
    })
      .prefix('images/:imageId')
      .namespace('App/Controllers/Http/ApiV1/Private/Orders/Images')
      .as('images')
      .where('imageId', Route.matchers.number())
  })
    .prefix('orders/:orderId')
    .namespace('App/Controllers/Http/ApiV1/Private/Orders')
    .as('orders')
    .where('orderId', Route.matchers.number())

  Route.group(() => {
    Route.resource('tags', 'Tags/Controller').only(['index'])
    Route.resource('events', 'Events/Controller').only(['index'])
    Route.resource('/:eventId/owners', 'Owners/Controller').only(['index'])
  })
    .prefix('filters')
    .namespace('App/Controllers/Http/ApiV1/Private/Filters')
    .as('filters')

  Route.resource('products', 'Products/Controller').only(['index', 'show', 'update'])

  Route.group(() => {
    Route.resource('connect', 'Connect/Controller').only(['index'])
    Route.resource('folders', 'Folders/Controller').only(['index', 'store'])
    Route.resource('credentials', 'Credentials/Controller').only(['index'])
  })
    .prefix('google-drive')
    .namespace('App/Controllers/Http/ApiV1/Private/GoogleDrive')
    .as('googleDrive')
})
  .prefix('v1')
  .namespace('App/Controllers/Http/ApiV1/Private')
  .as('ApiV1')
  .middleware('auth:admin')
  .where('id', Route.matchers.number())

Route.group(() => {
  Route.resource('google/callback', 'GoogleDrive/Controller').only(['index'])
})
  .prefix('v1/auth')
  .namespace('App/Controllers/Http/ApiV1/Public')
  .as('ApiV1Public')
