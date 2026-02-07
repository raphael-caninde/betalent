'use client'

import { useDropzone } from 'react-dropzone'
import { useEffect, useRef } from 'react'

export default function FileDrop ({
  onError = undefined,
  onDrag = undefined,
  onSuccess = undefined,
  onReset = undefined,
  fileDropConfig,
  children,
  ...props
}) {
  const dropzone = useDropzone({
    ...fileDropConfig,
  })

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } = dropzone

  const ref = useRef(false)

  const hasError = isDragActive && isDragReject
  const success = isDragActive && isDragAccept
  const reset = !isDragActive && !isDragAccept && !isDragReject

  useEffect(() => {
    hasError && onError?.()
  }, [hasError])

  useEffect(() => {
    success && onSuccess?.()
  }, [success])

  useEffect(() => {
    ref.current && onDrag?.(isDragActive)

    ref.current = true
  }, [isDragActive])

  useEffect(() => {
    reset && onReset?.()
  }, [reset])

  return (
    <div
      {...getRootProps()}
      {...props}
    >
      <label htmlFor="dropzone-file" className="cursor-pointer w-fit h-fit">
        {children}
      </label>
      <input {...getInputProps()} className="hidden" />
    </div>
  )
}
