import axios from 'axios'
import { t } from 'try'
import { Env } from './environment.js'

export async function zeroBounceValidateOne(email: string) {
  const [ok, error, response] = await t(
    axios.get<ZeroBounceOneResponse>('https://api.zerobounce.net/v2/validate', {
      params: {
        api_key: Env.CLICKMAX_ZERO_BOUNCE_API_KEY,
        ip_address: '',
        email,
      },
    }),
  )

  if (!ok) {
    throw error
  }

  return response!.data
}

export async function zeroBounceValidateBatch(emails: string[]) {
  if (emails.length > 200) {
    throw new Error('Maximum number of emails is 200')
  }

  const response = await axios.post<ZeroBounceBatchResponse>(
    'https://api.zerobounce.net/v2/validatebatch',
    {
      api_key: Env.CLICKMAX_ZERO_BOUNCE_API_KEY,
      email_batch: emails.map((email_address) => ({
        email_address,
        ip_address: null,
      })),
    },
  )

  return response.data
}

export type ZeroBounceOneResponse = EmailValidationResponse

export interface ZeroBounceBatchResponse {
  email_batch: EmailValidationResponse[]
  errors: EmailBatchError[]
}
export type EmailValidationStatus =
  | 'valid'
  | 'invalid'
  | 'catch-all'
  | 'unknown'
  | 'spamtrap'
  | 'abuse'
  | 'do_not_mail'
export type EmailValidationSubStatus =
  | 'alternate'
  | 'antispam_system'
  | 'greylisted'
  | 'mail_server_temporary_error'
  | 'forcible_disconnect'
  | 'mail_server_did_not_respond'
  | 'timeout_exceeded'
  | 'failed_smtp_connection'
  | 'mailbox_quota_exceeded'
  | 'exception_occurred'
  | 'possible_trap'
  | 'role_based'
  | 'global_suppression'
  | 'mailbox_not_found'
  | 'no_dns_entries'
  | 'failed_syntax_check'
  | 'possible_typo'
  | 'unroutable_ip_address'
  | 'leading_period_removed'
  | 'does_not_accept_mail'
  | 'alias_address'
  | 'role_based_catch_all'
  | 'disposable'
  | 'toxic'

export interface EmailValidationResponse {
  address: string
  status: EmailValidationStatus
  sub_status: EmailValidationSubStatus
  free_email: boolean
  did_you_mean: any
  account: string | null
  domain: string | null
  domain_age_days: string
  smtp_provider: string
  mx_found: string
  mx_record: string
  firstname: string
  lastname: string
  gender: string
  country: string | null
  region: string | null
  city: string | null
  zipcode: string | null
  processed_at: string
}

export interface EmailBatchError {
  error: string
  email_address: string
}
