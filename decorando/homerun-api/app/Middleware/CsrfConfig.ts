import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import View from '@ioc:Adonis/Core/View'

export default class CsrfConfig {
  public async handle({ request }: HttpContextContract, next: () => Promise<void>) {
    // code for middleware goes here. ABOVE THE NEXT CALL
    View.global(
      'csrfField',
      () => '<input type="hidden" name="_csrf" value="' + request.csrfToken + '"/>'
    )
    View.global(
      'csrf_Field',
      '<input type="hidden" name="_csrf" value="' + request.csrfToken + '"/>'
    )
    View.global('csrfToken', request.csrfToken)
    await next()
  }
}
