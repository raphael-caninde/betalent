export interface SendEmailDTO {
  emails: string[]
  subject: string
  templateId?: string
  customData?: Record<string, unknown>
  appId?: string
}
