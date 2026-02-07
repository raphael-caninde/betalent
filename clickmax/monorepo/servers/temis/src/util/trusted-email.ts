import { Env } from './environment.js'

/**
 * Valida se um email pertence a um domínio confiável
 */
export function isValidTrustedEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return Env.CLICKMAX_TRUSTED_EMAIL_DOMAINS.some((domain) => email.endsWith(domain))
}

/**
 * Valida se um email pode exportar lead detalhado
 */
export function isValidExportLeadCsvDetailedEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return Env.CLICKMAX_TRUSTED_EXPORT_LEAD_CSV_DETAILED_EMAILS.some(
    (trustedEmail) => email === trustedEmail,
  )
}
