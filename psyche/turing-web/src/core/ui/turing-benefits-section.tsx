import { RiFireLine } from '@remixicon/react';
import gsap from 'gsap';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '../lib/tailwind/tailwind-utils';
import { ChevronSquare } from './icons/chevron-square';
import { CirclesBackground } from './icons/circles-background';
import { TuringLogo } from './icons/turing-logo';

export const TuringBenefitsSection = () => {
  const { t } = useTranslation();
  const cardContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);

  const cards = [
    {
      id: 1,
      className:
        'absolute flex items-end justify-center rounded-3xl bg-neutral-0 p-4',
      content: (
        <p className="font-jakarta font-normal text-neutral-600 text-sm leading-[170%]">
          {t('auth.card1.description')}
        </p>
      ),
    },
    {
      id: 2,
      className:
        'absolute flex items-center justify-center rounded-3xl border border-neutral-400/20 bg-linear-92 from-[-84.64%] from-white/10 to-[116.41%] to-neutral-450/6',
    },
    {
      id: 3,
      className:
        'absolute flex flex-col items-start justify-center gap-4 rounded-3xl border border-neutral-400/20 bg-neutral-800 p-4',
      content: (
        <>
          <div className="flex h-full w-full items-start justify-between">
            <div className="flex items-center justify-center rounded-2xl bg-neutral-700 p-2">
              <RiFireLine className="min-h-6 min-w-6 text-neutral-0" />
            </div>
            <ChevronSquare className="mt-2 min-h-3 min-w-3 text-neutral-100" />
          </div>
          <p className="font-jakarta font-normal text-neutral-100 text-sm leading-[170%]">
            {t('auth.card2.description')}
          </p>
        </>
      ),
    },
    {
      id: 4,
      className:
        'absolute flex items-center justify-center rounded-3xl bg-neutral-0 p-4',
      positions: { top: 140, left: 180 },
      content: <TuringLogo className="h-[74px] w-[98px] text-neutral-1000" />,
    },
    {
      id: 5,
      className:
        'absolute flex items-center justify-center rounded-3xl border border-neutral-400/20 bg-linear-92 from-[-84.64%] from-white/10 to-[116.41%] to-neutral-450/6',
    },
    {
      id: 6,
      className:
        'absolute flex flex-col items-start justify-center gap-4 rounded-3xl border border-neutral-400/20 bg-neutral-800 px-[14px] py-4',
      content: (
        <>
          <div className="flex h-full w-full items-start justify-between">
            <div className="flex items-center justify-center rounded-2xl bg-neutral-700 p-2">
              <RiFireLine className="min-h-6 min-w-6 text-neutral-0" />
            </div>
            <ChevronSquare className="mt-2 min-h-3 min-w-3 text-neutral-100" />
          </div>
          <p className="font-jakarta font-normal text-neutral-100 text-sm leading-[170%]">
            {t('auth.card3.description')}
          </p>
        </>
      ),
    },
  ];

  const [animationStep, setAnimationStep] = useState(cards.length - 1);

  const cardPositions = [
    { top: 0, left: 0 },
    { top: 0, left: 180 },
    { top: 140, left: 180 },
    { top: 280, left: 180 },
    { top: 280, left: 0 },
    { top: 140, left: 0 },
  ];

  const animateCards = useCallback(() => {
    cardRefs.current.forEach((card, i) => {
      const nextPosition = cardPositions[(i + animationStep) % cards.length];
      gsap.to(card, {
        top: nextPosition.top,
        left: nextPosition.left,
        duration: 0.3,
        ease: 'back.out(1.3)',
      });
    });
  }, [animationStep, cards.length]);

  useLayoutEffect(() => {
    const interval = setInterval(() => {
      animateCards();

      setAnimationStep((prev) => {
        if (prev === 0) return cards.length - 1;
        return prev - 1;
      });

      // biome-ignore lint/style/noNonNullAssertion: <explanation>
      cardRefs.current.unshift(cardRefs.current.pop()!);
    }, 1000);

    return () => clearInterval(interval);
  }, [animateCards, cards.length]);

  return (
    <section className="relative flex min-h-full min-w-full items-center justify-center overflow-hidden py-[310px]">
      <CirclesBackground className="absolute inset-0 h-full w-full" />

      <div
        ref={cardContainerRef}
        className="relative z-10 flex h-full max-h-[404px] w-full max-w-[352px] flex-wrap items-center justify-center gap-[14px]"
      >
        {cards.map((card, index) => (
          <div
            key={card.id}
            ref={(el) => {
              if (el) {
                cardRefs.current[index] = el;
              }
            }}
            className={cx('h-[125px] w-[169px]', card.className)}
            style={{
              top: cardPositions[index].top,
              left: cardPositions[index].left,
            }}
          >
            {card.content}
          </div>
        ))}
      </div>
    </section>
  );
};
