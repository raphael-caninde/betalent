/**
 * Configuração de cada drive (bucket)
 *
 * @property bucket – nome do bucket usado pelo SDK e para construir URLs.
 * @property baseUrl – URL pública ou CDN para servir os objetos diretamente (por exemplo, CloudFront).
 * @property distributionId – ID da distribuição CloudFront para invalidações.
 */
export interface DriveConfig {
  bucket: string
  distributionId?: string
  cloudfrontUrl?: string
  /** Defaults to aws */
  s3Url?: string
}
