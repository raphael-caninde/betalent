import { Icons } from '@/components/atoms'
import { FirstAccess, Footer } from '@/components/organisms/Auth'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'

export const metadata = {
  title: 'Primeiro Acesso'
}

export default function LoginPage () {
  return (
    <div className='w-full h-full px-6 py-8 lg:px-8 lg:gap-20 bg-details-hover'>
      <div className={cn('flex flex-col justify-between items-center max-w-[450px] mx-auto h-full', manrope.className)}>
          <Icons.Logo className="mb-12 mx-auto" width={267} height={50} />
          <FirstAccess.Form />
        <Footer />
      </div>
    </div>
  )
}
