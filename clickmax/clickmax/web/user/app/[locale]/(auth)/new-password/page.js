import { Footer, NewPassword } from '@/components/organisms/Auth'
import { Icons } from '@/components/atoms'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.NewPassword.titlePage,
  }
}

export default function newPassword () {
  return (
    <div className='w-full h-screen bg-gray-base flex flex-col items-center justify-between pt-[47px] pb-[45px]'>
      <div>
        <div className='w-full flex justify-center'>
          <Icons.Clickmax width={122} height={28} />
        </div>
        <NewPassword.Form />
      </div>

      <Footer />
    </div>
  )
}
