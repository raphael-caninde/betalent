/*
|--------------------------------------------------------------------------
| Application middleware
|--------------------------------------------------------------------------
|
| This file is used to define middleware for HTTP requests. You can register
| middleware as a `closure` or an IoC container binding. The bindings are
| preferred, since they keep this file clean.
|
*/

import Server from '@ioc:Adonis/Core/Server'

/*
|--------------------------------------------------------------------------
| Global middleware
|--------------------------------------------------------------------------
|
| An array of global middleware, that will be executed in the order they
| are defined for every HTTP requests.
|
*/
Server.middleware.register([
  () => import('@ioc:Adonis/Core/BodyParser'),
  () => import('App/Middleware/CsrfConfig'),
  () => import('App/Middleware/PerformanceMetrics'),
  () => import('App/Middleware/SystemMetrics'),
  () => import('App/Middleware/Telemetry'),
])

/*
|--------------------------------------------------------------------------
| Named middleware
|--------------------------------------------------------------------------
|
| Named middleware are defined as key-value pair. The value is the namespace
| or middleware function and key is the alias. Later you can use these
| alias on individual routes. For example:
|
| { auth: () => import('App/Middleware/Auth') }
|
| and then use it as follows
|
| Route.get('dashboard', 'UserController.dashboard').middleware('auth')
|
*/
Server.middleware.registerNamed({
  //   'swagger-auth': 'Adonis/Addons/Swagger/AuthMiddleware',
  'auth': () => import('App/Middleware/Auth'),
  'admin-jwt': () => import('App/Middleware/AdminJWT'),
  'client-jwt': () => import('App/Middleware/ClientJWT'),
  'client-class': () => import('App/Middleware/ClientClass'),
  'role': () => import('App/Middleware/Role'),
  'hotmart-webhook': () => import('App/Middleware/HotmartWebhook'),
  'client-import': () => import('App/Middleware/ClientImportToken'),
})
