import { useTranslation } from 'react-i18next'

export const getActivityName = ({
  eventName,
  translatedEventName,
}: {
  eventName: string
  translatedEventName: string
}) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Activity.names', { returnObjects: true })

  return t[eventName as keyof typeof t] || translatedEventName
}
