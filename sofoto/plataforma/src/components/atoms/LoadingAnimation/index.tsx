'use client'

import React from 'react'
import Lottie from 'react-lottie'
import animationData from './GreenAnimation.json'
import { ContainerLoading } from './styles'

const LoadingAnimation = () => {
  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice',
    },
  }

  return (
    <ContainerLoading>
      <Lottie options={defaultOptions} />
    </ContainerLoading>
  )
}

export default LoadingAnimation
