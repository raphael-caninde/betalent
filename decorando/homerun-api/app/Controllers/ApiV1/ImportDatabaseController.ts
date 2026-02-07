import { promisify } from 'util'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { ImportDatabaseValidator } from 'App/Validators/admins/ImportDatabaseValidator'

const exec = promisify(require('child_process').exec)

export default class ImportDatabaseController {
  public async store({ response, request }: HttpContextContract) {
    try {
      const { param } = await request.validate(ImportDatabaseValidator)
      const { stdout, stderr } = exec(
        `python3 scripts/database_transfer.py ${param ?? ''} > output_python_import.txt`
      )

      if (stderr) {
        throw Error(stderr)
      } else {
        try {
          const data = JSON.parse(stdout)
          response.send({ data })
        } catch (e) {
          response.send({ stdout })
        }
      }
    } catch (error) {
      return response.status(400).send({ message: error.message })
    }
  }
}
