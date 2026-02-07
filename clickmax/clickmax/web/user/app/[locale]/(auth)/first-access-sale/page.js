import { Icons } from '@/components/atoms'
import { FirstAccessSale, Footer } from '@/components/organisms/Auth'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.FirstAccessAuth.titlePage
  }
}

export default function LoginPage () {
  return (
    <div className='w-full h-full px-6 py-8 lg:px-8 lg:gap-20 '>
      <div className={cn('flex flex-col justify-between items-center mx-auto h-full', manrope.className)}>
          <Icons.Logo className="mb-12 mx-auto" width={267} height={50} />
          <FirstAccessSale.Form />
        <Footer />
      </div>
    </div>
  )
}
