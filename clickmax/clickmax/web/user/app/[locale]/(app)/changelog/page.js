import { Changelog } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Changelog.titlePage,
  }
}

export default function ChangelogPage ({ params: { locale } }) {
  return (
    <div className='content-container px-6 bg-[#F8F9FA]'>
      <Changelog.Header />
      <Changelog.Body locale={locale} />
    </div>
  )
}
