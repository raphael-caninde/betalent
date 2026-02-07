/*
|--------------------------------------------------------------------------
| Preloaded File
|--------------------------------------------------------------------------
|
| Any code written inside this file will be executed during the application
| boot.
|
*/

import Bull from '@ioc:Rocketseat/Bull'
import Application from '@ioc:Adonis/Core/Application'

// const PORT = Env.get('BULL_PORT')

Bull.process()

if (
  ![Application.makePath('ace'), Application.makePath('test.ts')].includes(
    process.mainModule?.filename || ''
  )
) {
  Bull.process()
  // Bull.ui(PORT)
}
// if (isDevelopment) {
//   Bull.ui(PORT)
// }
