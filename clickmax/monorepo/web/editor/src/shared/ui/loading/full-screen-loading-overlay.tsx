import React, { useState } from 'react'
import Lottie from 'react-lottie'
import animationData from '../lotties/spinner.json'

const lottieOptions = {
  loop: true,
  autoplay: true,
  animationData,
}

export interface FullScreenLoadingOverlayRef {
  show(): void
  hide(): void
}

export const FullScreenLoadingOverlay = React.memo(
  React.forwardRef<FullScreenLoadingOverlayRef>((_, ref) => {
    const [isShowing, setIsShowing] = useState(false)

    function show() {
      setIsShowing(true)
    }

    function hide() {
      setIsShowing(false)
    }

    React.useImperativeHandle(ref, () => ({ show, hide }))

    return isShowing ? (
      <div className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-100">
        <Lottie options={lottieOptions} width={140} height={140} isClickToPauseDisabled={true} />
      </div>
    ) : null
  }),
)
