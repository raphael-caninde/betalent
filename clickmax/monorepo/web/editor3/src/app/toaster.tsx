import * as PrimitiveToast from '@radix-ui/react-toast'
import { useRef, useState } from 'react'
import { tv } from 'tailwind-variants'
import { useSnapshot } from 'valtio'
import type { Toast as ToastProps } from '@/shared/lib/toast'
import { _toastState } from '@/shared/lib/toast'
import { Checkmark, Delete, ErrorIcon, Info, Warning } from '@/shared/ui/icons'

const EXIT_DURATION = 100

const toastStyles = tv({
  slots: {
    root: 'rounded-t bg-white shadow-[hsl(206_22%_7%_/_35%)_0px_10px_38px_-10px,_hsl(206_22%_7%_/_20%)_0px_10px_20px_-15px] data-[swipe=cancel]:translate-x-0 data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=closed]:animate-hide data-[state=open]:animate-slideIn data-[swipe=end]:animate-swipeOut data-[swipe=cancel]:transition-[transform_200ms_ease-out]',
    container: 'flex w-full items-center gap-2 p-4',
    title: 'flex items-center justify-between gap-2 text-xs font-extrabold text-gray-900',
    description: 'text-xs font-semibold text-gray-900',
    progress: 'h-[2px] w-full',
    statusIcon: 'min-h-5 min-w-5',
  },
  variants: {
    type: {
      success: {
        progress: 'bg-green-600',
        statusIcon: 'fill-green-600',
      },
      error: {
        progress: 'bg-red-600',
        statusIcon: '',
      },
      warning: {
        progress: 'bg-yellow-600',
        statusIcon: 'fill-yellow-600',
      },
      info: {
        progress: 'bg-primary-500',
        statusIcon: 'fill-primary-500',
      },
    },
  },
})

// TODO: trocar icones
const icons = {
  error: ErrorIcon,
  success: Checkmark,
  info: Info,
  warning: Warning,
}

function Toast({ id, description, title, type, options }: ToastProps) {
  const [open, setOpen] = useState(true)
  const progressRef = useRef<HTMLDivElement>(null)

  const { duration = 3500 } = options || {}
  const durationIsInfinity = duration === Number.POSITIVE_INFINITY
  const styles = toastStyles({ type })

  function handleOpenChange(value: boolean) {
    setOpen(value)

    if (!value) {
      setTimeout(
        () => (_toastState.toasts = _toastState.toasts.filter((toast) => toast.id !== id)),
        EXIT_DURATION,
      )
    }
  }

  function handlePause() {
    if (progressRef.current) {
      progressRef.current.style.animationPlayState = 'paused'
    }
  }

  function handleResume() {
    if (progressRef.current) {
      progressRef.current.style.animationPlayState = 'running'
    }
  }

  const CurrentIcon = icons[type]

  return (
    <PrimitiveToast.Root
      open={open}
      duration={duration}
      onOpenChange={handleOpenChange}
      onPause={handlePause}
      onResume={handleResume}
      className={styles.root()}
    >
      <div className={styles.container()}>
        {<CurrentIcon className={styles.statusIcon()} />}

        <div>
          <PrimitiveToast.Title className={styles.title()}>{title}</PrimitiveToast.Title>

          {description ? (
            <PrimitiveToast.Description className={styles.description()}>
              {description}
            </PrimitiveToast.Description>
          ) : null}
        </div>

        <button onClick={() => handleOpenChange(false)} className="ml-auto">
          <Delete width={24} height={24} />
        </button>
      </div>
      {durationIsInfinity ? null : (
        <div
          ref={progressRef}
          className={styles.progress()}
          style={{
            animation: `progress-bar ${duration / 1000}s linear forwards`,
          }}
        />
      )}
    </PrimitiveToast.Root>
  )
}

export function Toaster() {
  const { toasts } = useSnapshot(_toastState)

  return (
    <PrimitiveToast.Provider swipeDirection="right">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}

      <PrimitiveToast.Viewport className="fixed right-0 bottom-0 z-[2147483647] m-0 flex w-[380px] max-w-[100vw] list-none flex-col gap-[10px] p-[var(--viewport-padding)] outline-none [--viewport-padding:_25px]" />
    </PrimitiveToast.Provider>
  )
}
