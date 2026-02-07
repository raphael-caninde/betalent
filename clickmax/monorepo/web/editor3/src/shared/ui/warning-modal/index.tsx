import { mdiAlertCircle } from '@mdi/js'
import Icon from '@mdi/react'
import { useEffect, useState } from 'react'

export default function EditWarningModal() {
  const [open, setOpen] = useState(false)
  const [dontShowAgain, setDontShowAgain] = useState(false)

  useEffect(() => {
    const ignored = localStorage.getItem('mobileEditWarningIgnored')
    if (ignored === 'true') return

    function handleOpenModal() {
      setOpen(true)
    }

    window.addEventListener('mobile-edit-warning', handleOpenModal)

    return () => {
      window.removeEventListener('mobile-edit-warning', handleOpenModal)
    }
  }, [])

  function handleClose() {
    if (dontShowAgain) {
      localStorage.setItem('mobileEditWarningIgnored', 'true')
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={handleClose}
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
      }}
    >
      <div
        className="w-full max-w-sm rounded-lg p-6"
        style={{
          backgroundColor: 'transparent',
          color: 'white',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex justify-center">
          <div className="rounded-full bg-yellow-400/90 p-3 shadow-md">
            <Icon path={mdiAlertCircle} size={1.0} color="black" />
          </div>
        </div>
        <h2 className="mt-4 text-center font-semibold text-xl">
          Recomendamos editar página somente no computador.
        </h2>
        <p className="mb-4 text-center">
          Salve sempre suas edições para recuperá-las pelo histórico, caso algo dê errado no
          celular.
        </p>
        <label className="mb-4 flex cursor-pointer items-center text-sm">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={() => setDontShowAgain((prev) => !prev)}
            className="mr-2"
          />
          Quero editar mesmo sabendo que não é a experiência perfeita no celular.
        </label>
        <button
          onClick={handleClose}
          className="mt-2 w-full rounded-full border border-[#D9F24F] bg-[#D9F24F] px-4 py-2 text-[#1C2024] transition-colors hover:bg-white hover:text-blue-700"
        >
          Continuar Editando
        </button>
      </div>
    </div>
  )
}
