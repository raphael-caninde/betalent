'use client'

import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/utils/classnames'
import { Icons } from '..'
import { useSnapshot } from 'valtio'
import { elevioActions, elevioStore } from '@/store/ducks/elevio'
import { userStore } from '@/store/ducks/user'
import { useTranslations, useLocale } from 'next-intl'

export default function ElevioTooltip ({
  children,
  articleId,
  openLauncherId,
  side = 'right',
  align,
  ...props
}) {
  const t = useTranslations('Components.ElevioTooltip')
  const locale = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const { articles } = useSnapshot(elevioStore)
  const { profile } = useSnapshot(userStore)
  const tooltipRef = useRef(null)

  const openLauncher = (openLauncherId) => {
    window._elev.openArticle(openLauncherId)
    setIsOpen(false)
  }

  useEffect(() => {
    if (articleId) {
      elevioActions.getArticle({ articleId, locale })
    }
  }, [articleId])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (isOpen && !tooltipRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('click', handleOutsideClick)
    } else {
      document.removeEventListener('click', handleOutsideClick)
    }

    return () => {
      document.removeEventListener('click', handleOutsideClick)
    }
  }, [isOpen, tooltipRef])

  if (!profile || typeof window === 'undefined' || articles[articleId] === 0 || !articles[articleId]) return <></>

  return (
    <div ref={tooltipRef} >
      <TooltipPrimitive.Provider ref={tooltipRef}>
        <TooltipPrimitive.Root {...props} open={isOpen}>
          <TooltipPrimitive.Trigger asChild>
            <div
              className="w-fit cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
            >
              <Icons.ExclamationCircle2
                width={20}
                height={20}
                className={cn(
                  'stroke-[#7A8696] active:stroke-[#7094F2] hover:stroke-[#B7C2D2] ease-in duration-150'
                )}
              />
            </div>
          </TooltipPrimitive.Trigger>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            hideWhenDetached
            sideOffset={align ? 4 : 27}
            className={cn(
              'radix-side-top:animate-slide-down-fade',
              'radix-side-right:animate-slide-left-fade',
              'radix-side-bottom:animate-slide-up-fade',
              'radix-side-left:animate-slide-right-fade',
              'w-full max-w-[304px] bg-white z-10 rounded-lg border border-indigo-400 whitespace-normal',
              openLauncherId ? 'pt-4' : 'py-4 px-3'
            )}
          >
            <div className={cn('w-full text-center', openLauncherId && 'px-3')}>
              <p className="text-sm text-black-base font-bold pb-2">
                {articles[articleId]?.title}
              </p>
              <p
                className="text-xs text-black-base font-medium "
                dangerouslySetInnerHTML={{
                  __html: articles[articleId]?.body,
                }}
              />
            </div>
            {openLauncherId && (
              <div className="w-full rounded-b-lg py-3 px-4 mt-4 bg-indigo-100 justify-center items-center gap-3 inline-flex">
                <div className="justify-center items-center gap-3 flex">
                  <Icons.HelpBalloon
                    width={24}
                    height={24}
                    className="stroke-primary-max"
                  />
                  <div
                    onClick={() => openLauncher(openLauncherId)}
                    className="cursor-pointer text-indigo-600 text-sm font-semibold"
                  >
                    {t('body')}
                  </div>
                </div>
              </div>
            )}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Root>
      </TooltipPrimitive.Provider>
    </div>
  )
}
