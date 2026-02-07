import Route from '@ioc:Adonis/Core/Route'

Route.get('/login', (res) => {
  return res.view.render('auth.login.edge')
})
