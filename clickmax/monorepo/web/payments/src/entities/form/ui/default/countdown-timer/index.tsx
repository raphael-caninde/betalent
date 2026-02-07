import { useEffect, useState } from 'react'
import * as Icon from '@/shared/ui/icons'

type CountdownTimerProps = {
  initialTime: number
}

export const CountdownTimer = ({ initialTime }: CountdownTimerProps) => {
  const [time, setTime] = useState(initialTime)
  const [totalTime] = useState(initialTime)

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prevTime) => (prevTime > 0 ? prevTime - 1 : 0))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const formatTime = (timeNumber: number) => {
    const minutes = Math.floor(timeNumber / 60)
    const seconds = timeNumber % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const progress = (time / totalTime) * 100
  const isFinished = progress > 0

  return (
    <div className="flex w-full flex-col gap-6 rounded-2xl bg-white p-6">
      <p className="font-manrope font-semibold text-gray-900 text-lg leading-[120%]">
        Sua reserva expira em:
      </p>
      <div className="flex gap-4">
        {isFinished ? (
          <Icon.ClockTimerFast className="h-[32px] w-[32px]" />
        ) : (
          <Icon.ClockTimerFinished className="h-[32px] w-[32px]" />
        )}

        <h5 className="font-manrope font-semibold text-[32px] text-gray-900 leading-[120%]">
          {formatTime(time)}
        </h5>
      </div>

      {isFinished ? (
        <div className="h-[16px] w-full rounded-lg bg-gray-100">
          <div className="h-[16px] rounded-lg bg-emerald-700" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <p className="font-manrope font-semibold text-[13px] text-yellow-800 leading-[120%]">
          Atualize a página e tente novamente
        </p>
      )}
    </div>
  )
}
