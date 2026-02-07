import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import Lottie from 'react-lottie'
import animationData from './animation/confetis.json'
import { onboardingActions } from '@/store/ducks/onboarding'

export default function Card ({ title, children, status, step, animate = false }) {
  if (status === 'blocked') {
    return <></>
  }

  const animationOptions = {
    loop: false,
    autoplay: animate,
    animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    },
  }

  const animationEventListeners = [
    {
      eventName: 'complete',
      callback: () => onboardingActions.resetAnimation(),
    },
  ]

  return (
    <div
      className={cn(
        'w-full pt-[50px] pb-8 pl-[50px] min-h-[191px] rounded-2xl flex relative transition-all duration-200 overflow-hidden',
        { 'bg-white': status !== 'open' },
        { 'bg-[#B3FF53]': status === 'open' },
      )}
    >
      {status === 'concluded'
        ? (
          <>
            <div className="text-[50px] leading-[120%] text-gray-400 mr-[51px]">
              {step}
            </div>
            <div className="w-full flex flex-col gap-8 mr-[144px]">
              <div className="flex w-full max-w-[556px] text-[22px] font-semibold font-manrope text-black-base leading-[120%] -tracking-[0.44px]">
                {title}
              </div>
              <div className="w-full">{children}</div>
            </div>
            <div
              className='flex absolute right-8 top-8 justify-center items-center bg-[#B3FF53] rounded-full w-[56px] h-[56px] '
            >
              <Icons.CheckOnboarding />
            </div>
            {animate &&
              <div className='absolute top-0 right-[160px]'>
                <Lottie
                  options={animationOptions}
                  height={260}
                  width={260}
                  eventListeners={animationEventListeners}
                />
              </div>
            }
          </>
          )
        : (
          <>
            <div className="text-[50px] leading-[120%] text-primary-800 mr-[51px]">
              {step}
            </div>
            <div className="w-full flex flex-col gap-8 mr-[144px]">
              <div className="flex w-full max-w-[560px] text-[22px] font-semibold font-manrope text-gray-900 leading-[120%] -tracking-[0.44px]">
                {title}
              </div>
              <div className="w-full">{children}</div>
            </div>
            <div
              className='flex absolute right-8 top-8 justify-center items-center bg-gray-100 rounded-full w-[56px] h-[56px] '
            >
              <Icons.CheckOnboarding stroke='#D7DDE6' />
            </div>
          </>
          )}
    </div>
  )
}
