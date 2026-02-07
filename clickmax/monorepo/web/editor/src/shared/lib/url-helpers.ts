/* URL padrão fornecida pelo back-end para representar a ausência de uma imagem
 * no favicon ou na thumbnail nas configurações.
 */
const placeholderUrl = 'https://s3.clickmax.localhost/clickmax-projects-dev/placeholder.png'

/**
 * Verifica se a URL fornecida contém a URL de placeholder predefinida.
 *
 * @param {string | null | undefined} imageUrl - A URL da imagem a ser verificada.
 * @returns {boolean} - Retorna `true` se a URL da imagem contiver a URL de placeholder,
 *                      caso contrário, `false`.
 */
export function verifyImageUrl(imageUrl: string | null | undefined) {
  return imageUrl?.includes(placeholderUrl)
}
