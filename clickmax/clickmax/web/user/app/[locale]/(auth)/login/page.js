import { Icons } from '@/components/atoms'
import { Footer, Login } from '@/components/organisms/Auth'

export const metadata = {
  title: 'Login',
}

export default function LoginPage () {
  return (
    <div className='w-full h-screen bg-gray-base flex flex-col items-center pt-[47px]'>
      <div className='w-full flex justify-center'>
        <Icons.Clickmax width={122} height={28} />
      </div>
      <Login.Form />
      <Footer />
    </div>
  )
}
