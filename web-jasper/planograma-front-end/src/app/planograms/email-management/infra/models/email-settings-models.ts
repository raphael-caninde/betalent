import type { GenericTableParams } from '@/core/components/news/types'

export interface CreateEmailSettingResponse {
  inserted: {
    id: number
    day_of_week: string
    category: string
    run_time: string
    is_active: boolean
  }[]
  not_inserted: {
    id: number
    day_of_week: string
    category: string
    run_time: string
    is_active: boolean
  }[]
}

export interface GetEmailSettingsParams extends GenericTableParams {}

export interface CreateEmailSettingTenant {
  day_of_week: string
  run_time: string
  category: string[]
}

export interface EmailSettingResponse {
  id: number
  day_of_week: string
  category: string
  run_time: string
  is_active: boolean
}

export interface EmailSetting {
  id: number
  dayOfWeek: string
  category: string
  runTime: string
  isActive: boolean
}

export interface UpdateEmailSettingTenant {
  schedule_export_id: number
  day_of_week: string
  run_time: string
  category: string
}

export interface CreateEmailSettingsFormData {
  weekDays?: string
  time?: Date
  categories?: string[] | string
}

export function emailSettingFromJson(json: Record<any, any>): EmailSetting {
  return {
    category: json.category,
    dayOfWeek: weekDays[json.day_of_week],
    id: json.id,
    isActive: json.is_active,
    runTime: json.run_time
  }
}

export const weekDays: Record<string, string> = {
  Monday: 'Segunda-feira',
  Tuesday: 'Terça-feira',
  Wednesday: 'Quarta-feira',
  Thursday: 'Quinta-feira',
  Friday: 'Sexta-feira',
  Saturday: 'Sábado',
  Sunday: 'Domingo'
}
