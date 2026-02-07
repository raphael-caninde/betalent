import { createFileRoute } from '@tanstack/react-router'
import Icons from '@/components/atoms/icons/index'
import ElevioModal from '@/components/molecules/elevio-modal'
import { openSupportModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/magic-info')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <section className="flex min-h-screen flex-col items-center gap-10 p-6 md:gap-14 md:py-16">
      <Icons.ClickmaxV2 className="self-center" />

      <div className="flex w-full max-w-[995px] flex-col items-center gap-10 rounded-3xl bg-white/50 p-8 outline-1 outline-white/50 outline-offset-[-1px] backdrop-blur-[10px] md:gap-16 md:px-[90px] md:py-[60px]">
        <h1 className="text-center font-bold font-plus-jakarta-sans text-2xl text-[#1F2123] leading-tight md:text-4xl">
          Ative seu acesso ao Clickmax
        </h1>

        <div className="flex flex-col gap-6 md:gap-10">
          <p className="font-inter font-medium text-[#565C61] text-sm leading-normal md:text-base">
            Você recebeu um email de confirmação de compra e agora precisa ativar sua conta no
            Clickmax para começar a usar a plataforma.
            <br />
            <br />
            Para ativar sua conta, localize em sua caixa de entrada o email com o assunto "
            <span className="font-bold">Sua jornada no Clickmax começa agora</span>":
          </p>
          <img src="/images/magic-info/email-1.webp" alt="Imagem email" className="h-auto w-full" />
          <p className="font-inter font-medium text-[#565C61] text-sm leading-normal md:text-base">
            Logo após encontrar este email, basta abri-lo e clicar no botão verde dentro deste
            email:
          </p>
          <img src="/images/magic-info/email-2.webp" alt="Imagem email" className="h-auto w-full" />
          <p className="font-inter font-medium text-[#565C61] text-sm leading-normal md:text-base">
            Após localizar o email:
            <ul className="list-decimal pl-4">
              <li className="">Abra a mensagem</li>
              <li className="">Clique no botão verde "Começar agora"</li>
              <li className="">Você será direcionado para a configuração da sua conta</li>
            </ul>
            <br />
            Em caso de qualquer dúvida, entre em contato com o nosso suporte{' '}
            <button
              type="button"
              onClick={() => void openSupportModal()}
              className="text-[#03A0F0] underline"
            >
              clicando aqui
            </button>
            .
          </p>
        </div>
      </div>

      <ElevioModal category="Clickmax" />
    </section>
  )
}
