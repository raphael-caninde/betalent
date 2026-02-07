import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/classnames'
import { useConfigs } from '../model/use-configs'

type StepItemProps = {
  isActive: boolean
  currentStep: boolean
  title: string
  subTitle: string
  number: string
}

const StepItem = ({ isActive, currentStep, subTitle, title, number }: StepItemProps) => {
  const { configs } = useConfigs()

  const [height, setHeight] = useState(0)

  const container = useRef<HTMLDivElement>(null)

  const background = isActive
    ? configs.steps.color.active.background
    : configs.steps.color.inactive.background

  const numberBackground = isActive
    ? configs.steps.color.active.backgroundNumber
    : configs.steps.color.inactive.backgroundNumber

  const numberSize = configs.steps.title.numberWidth
  const numberColor = isActive
    ? configs.steps.color.active.number
    : configs.steps.color.inactive.number

  const titleColor = isActive
    ? configs.steps.color.active.title
    : configs.steps.color.inactive.title

  const titleSize = configs.steps.title.width
  const subTitleShow = configs.steps.subtitle.show
  const subTitleColor = isActive
    ? configs.steps.color.active.subtitle
    : configs.steps.color.inactive.subtitle

  const subTitleSize = configs.steps.subtitle.width
  const arrowColor = isActive
    ? configs.steps.color.active.arrow
    : configs.steps.color.inactive.arrow

  useEffect(() => {
    if (container.current) {
      setHeight(container.current.offsetHeight)
    }
  }, [])

  return (
    <div
      ref={container}
      className={cn('relative flex w-full items-center gap-3 py-6 pr-1 pl-5', {
        'rounded-t-lg': configs.steps.stepperStyle === 'emphasis' && currentStep,
        'mt-2': configs.steps.stepperStyle === 'emphasis' && !currentStep,
      })}
      style={{
        background,
        borderBottom:
          configs.steps.stepperStyle === 'bottom-arrow'
            ? `2px solid ${configs.steps.color.active.arrow}`
            : 'none',
      }}
    >
      <div
        className="flex h-[34px] w-[34px] items-center justify-center rounded-full p-3"
        style={{
          backgroundColor: numberBackground,
        }}
      >
        <p
          style={{
            color: numberColor,
            fontSize: numberSize,
          }}
        >
          {number}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <h5
          className="font-manrope"
          style={{
            fontSize: titleSize,
            color: titleColor,
          }}
        >
          {title}
        </h5>
        {subTitleShow && (
          <p
            className="font-manrope"
            style={{
              fontSize: subTitleSize,
              color: subTitleColor,
            }}
          >
            {subTitle}
          </p>
        )}
      </div>

      {currentStep && (
        <>
          {configs.steps.stepperStyle === 'side-arrow' && height && (
            <div
              className="absolute right-0"
              style={{
                background: configs.steps.color.inactive.background,
                width: 0,
                height: 0,
                borderTop: `${(height + 2) / 2}px solid transparent`,
                borderBottom: `${(height + 2) / 2}px solid transparent`,
                borderLeft: `20px solid ${arrowColor}`,
              }}
            />
          )}

          {configs.steps.stepperStyle === 'bottom-arrow' && (
            <div
              className="absolute bottom-0 left-[45%]"
              style={{
                width: 0,
                height: 0,
                borderRight: '10px solid transparent',
                borderBottom: `11px solid ${arrowColor}`,
                borderLeft: '10px solid transparent',
              }}
            />
          )}
        </>
      )}
    </div>
  )
}

type StepperCustomProps = {
  step: 'personalData' | 'address' | 'payment'
  requiredAddress?: boolean
}

export const StepperCustom = ({ step, requiredAddress }: StepperCustomProps) => {
  const { configs } = useConfigs()

  const isHidden = configs.steps.orientation === 'hidden'
  const orientation = configs.steps.orientation === 'horizontal' ? 'row' : 'column'

  const isActiveStepOne = step === 'personalData' || step === 'address' || step === 'payment'

  const isActiveStepTwo = step === 'address' || step === 'payment'

  const isActiveStepThree = step === 'payment'

  return (
    <div
      className="w-full flex-wrap sm:flex-nowrap"
      style={{
        display: isHidden ? 'none' : 'flex',
        flexDirection: orientation,
        flexWrap: orientation === 'row' ? 'nowrap' : 'wrap',
      }}
    >
      <StepItem
        isActive={isActiveStepOne}
        currentStep={step === 'personalData'}
        title={configs.steps.title.step1}
        subTitle={configs.steps.subtitle.step1}
        number="1"
      />
      {configs.steps.stepsLength === '3' && requiredAddress ? (
        <StepItem
          currentStep={step === 'address'}
          isActive={isActiveStepTwo}
          title={configs.steps.title.step2}
          subTitle={configs.steps.subtitle.step2}
          number="2"
        />
      ) : null}

      <StepItem
        isActive={isActiveStepThree}
        currentStep={step === 'payment'}
        title={configs.steps.title.step3}
        subTitle={configs.steps.subtitle.step3}
        number={configs.steps.stepsLength === '3' && requiredAddress ? '3' : '2'}
      />
    </div>
  )
}
