import { Icons, Typography } from '@/components/atoms'
import '../styles/globals.css'
import '../styles/tailwind-input.css'

export const metadata = {
  title: 'Site em manutenção',
}

export default function MaintenancePage () {
  const year = new Date().getFullYear()

  return (
    <main className="w-full max-w-[680px] flex flex-wrap justify-center pt-8 m-auto">
      <Icons.Logo width={267} height={50} />

      <div className="relative mt-[134px] w-[680px] h-[380px] flex items-center justify-center bg-gradient-to-b from-violet-500 to-indigo-600 rounded-lg">
        <img className="w-[660px] h-[380px] ml-auto" src="/images/error-banner.png"></img>
        <p className="absolute text-center text-white text-[40px] font-bold">Voltaremos em breve.</p>
      </div>

      <Typography.Title className='mt-10 mb-4 w-full text-center'>Estamos em manutenção</Typography.Title>
      <div className="text-center"><span className="text-slate-500 text-[18px] font-medium leading-relaxed">Estamos trabalhando para melhorar sua experiência<br/>no Clickmax, </span><span className="text-slate-500 text-[18px] font-bold leading-relaxed">nossa plataforma retornará em breve.</span></div>
      <Typography.Body className='w-full text-center mt-[185px] mb-6'>Copryright  © {year} - Todos os direitos reservados</Typography.Body>

    </main>
  )
}
