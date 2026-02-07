import { Icons } from '@/components/atoms'
import '../styles/globals.css'
import '../styles/tailwind-input.css'
import Link from 'next/link'

export const metadata = {
  title: 'Página não encontrada',
}

export default function NotFoundPage () {
  return (
    <main className="w-full max-w-[880px] flex flex-wrap justify-center pt-8 m-auto">
      <Icons.Clickmax width={153} height={35} />

      <div className="relative mt-[116px] pt-[100px] w-full text-center flex flex-col gap-4">
        <p className="text-[56px] font-bold text-primary-700 z-10">
          Oops! Página não encontrada
        </p>
        <p className="text-xl font-medium text-gray-700 z-10 max-w-[685px] m-auto">
          Desculpe, mas não conseguimos encontrar a página que você estava
          procurando. Talvez estas opções possam ajudar:
        </p>
        <Icons.Number404
          width={880}
          height={356}
          className="stroke-gray-100 absolute top-0"
        />

        <div className="w-full flex justify-center items-center flex-col gap-8 z-10 pt-28">
          <Link href="/">
            <div className="flex items-center justify-center gap-2">
              <Icons.Home className="stroke-primary-900" />
              <p className="text-sm font-semibold text-primary-800">
                Página inicial
              </p>
            </div>
          </Link>
          <div
            onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 cursor-pointer"
          >
            <Icons.Reload className="stroke-primary-900" />
            <p className="text-sm font-semibold text-primary-800">
              Tentar novamente
            </p>
          </div>
          <Link href="https://clickmax.elevio.help/pt-br">
            <div className="flex items-center justify-center gap-2">
              <Icons.HelpCircle className="stroke-primary-900" />
              <p className="text-sm font-semibold text-primary-800">
                Preciso de ajuda
              </p>
            </div>
          </Link>
        </div>
      </div>
    </main>
  )
}
