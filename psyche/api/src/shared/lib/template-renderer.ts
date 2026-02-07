import fs from 'node:fs'
import path from 'node:path'
import { InvalidOrMissingTemplate, TemplateRenderingFailed } from '@module/identity/exceptions.js'
import handlebars from 'handlebars'

export const renderTemplate = async (
  fileName: string,
  context: Record<string, unknown>,
): Promise<string> => {
  const filePath = path.join(process.cwd(), 'src', 'module', 'identity', 'views', `${fileName}.hbs`)

  try {
    await fs.promises.access(filePath, fs.constants.F_OK)
    const fileContent = await fs.promises.readFile(filePath, 'utf8')
    const template = handlebars.compile(fileContent)
    return template(context)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new InvalidOrMissingTemplate(`Invalid or missing template: ${fileName}`)
    }
    throw new TemplateRenderingFailed()
  }
}
