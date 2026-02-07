import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'

import type { DropzoneOptions, DropzoneState } from 'react-dropzone'
import { useDropzone } from 'react-dropzone'

interface FileDropProps {
  onError?: () => void
  onDrag?: (isDragActive: boolean) => void
  onSuccess?: () => void
  onReset?: () => void
  fileDropConfig?: DropzoneOptions
  children?: ReactNode
  [key: string]: any
}

export default function FileDrop({
  onError,
  onDrag,
  onSuccess,
  onReset,
  fileDropConfig,
  children,
  ...props
}: FileDropProps) {
  const dropzone: DropzoneState = useDropzone({
    ...fileDropConfig,
  })

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject } = dropzone

  const ref = useRef<boolean>(false)

  const hasError = isDragActive && isDragReject
  const success = isDragActive && isDragAccept
  const reset = !isDragActive && !isDragAccept && !isDragReject

  useEffect(() => {
    if (hasError) {
      onError?.()
    }
  }, [hasError, onError])

  useEffect(() => {
    if (success) {
      onSuccess?.()
    }
  }, [success, onSuccess])

  useEffect(() => {
    if (ref.current) {
      onDrag?.(isDragActive)
    }
    ref.current = true
  }, [isDragActive, onDrag])

  useEffect(() => {
    if (reset) {
      onReset?.()
    }
  }, [reset, onReset])

  return (
    <div {...getRootProps()} {...props}>
      <label htmlFor="dropzone-file" className="h-fit w-fit cursor-pointer">
        {children}
      </label>
      <input {...getInputProps()} className="hidden" />
    </div>
  )
}
