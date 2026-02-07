import { createFileRoute } from '@tanstack/react-router'
import React from 'react'
import Icons from '@/components/atoms/icons/index'
import Footer from '@/components/organisms/auth/footer'
import { useAuthenticate } from '@/hook/use-authenticate'

export const Route = createFileRoute('/maintenance')({
  component: Maintenance,
})

function useCountdown(targetDate: Date) {
  const [timeLeft, setTimeLeft] = React.useState(() => targetDate.getTime() - Date.now())

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(targetDate.getTime() - Date.now())
    }, 1000)
    return () => clearInterval(interval)
  }, [targetDate])

  const totalSeconds = Math.max(0, Math.floor(timeLeft / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { hours, minutes, seconds }
}

function Maintenance() {
  useAuthenticate()
  const { hours, minutes, seconds } = useCountdown(new Date('2025-06-30T10:00:00.000Z'))

  return (
    <div className="flex min-h-screen flex-col justify-between">
      <div
        className="flex w-full flex-1 flex-col items-center pt-[66px]"
        style={{
          background: 'linear-gradient(180deg, #F0F0F3 0%, #F7F7FB 100%)',
        }}
      >
        <div
          className="absolute top-0 left-0 h-full w-2/3 opacity-20"
          style={{
            background: 'linear-gradient(130deg, #A2C6BF -11.22%, rgba(162, 198, 191, 0.00) 45.2%)',
          }}
        />
        <div
          className="absolute top-0 right-0 h-full w-2/3 opacity-20"
          style={{
            background: 'linear-gradient(232deg, #A2C6BF -2.53%, rgba(162, 198, 191, 0.00) 42.35%)',
          }}
        />

        <div className="z-[inherit] flex w-full flex-col items-center gap-[96px] px-5 sm:px-20">
          <Icons.ClickmaxV2 className="self-center" />

          <div className="gradient-border z-10 flex w-full max-w-[924px] flex-col items-center gap-8 rounded-3xl p-10 pb-[118px] backdrop-blur-base">
            <div className="absolute inset-[1.5px] rounded-[23px] bg-[#f5f5f8]" />
            <div className="z-[inherit] flex flex-col items-center gap-8">
              <img
                src="/images/maintenance.webp"
                alt="Sistema em manutenção"
                className="h-auto w-1/2 max-w-[280px]"
              />
              <div className="flex flex-col items-center gap-4">
                <span className="text-center font-bold font-plus-jakarta-sans text-[#1F2123] text-xl leading-tight sm:text-4xl">
                  Sistema em manutenção
                </span>
                <p className="text-center font-normal font-plus-jakarta-sans text-[#565C61] text-base leading-normal sm:text-xl">
                  Estamos aplicando melhorias para oferecer uma experiência ainda melhor.
                </p>
                <span className="text-center font-normal font-plus-jakarta-sans text-[#697077] text-base leading-snug">
                  Tempo restante para o retorno:{' '}
                  <span className="font-bold text-[#3A3D41]">
                    {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:
                    {String(seconds).padStart(2, '0')}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer className="bottom-0 left-20 mt-9" />
    </div>
  )
}
