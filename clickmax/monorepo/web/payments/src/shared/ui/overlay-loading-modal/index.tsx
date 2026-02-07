import Spinner from '@/shared/ui/spinner'

type OverlayLoadingModalProps = {
  show: boolean
  paymentType?: string
}

export const OverlayLoadingModal = ({ show, paymentType }: OverlayLoadingModalProps) => {
  if (paymentType === 'pix') {
    return null
  }

  return show ? (
    <div className="fixed inset-0 z-50 flex h-screen w-full flex-col items-center justify-center bg-[#000000] bg-opacity-45">
      <div className="flex h-[195px] w-full max-w-[666px] flex-col items-center justify-center gap-10 rounded-2xl bg-white px-6 py-16 sm:h-[311px]">
        <h2 className="font-manrope font-semibold text-[22px] text-black-base leading-[120%] sm:text-[32px]">
          Processando!
        </h2>

        <div className="flex items-center gap-[10px]">
          <Spinner className="h-[22px] w-[22px] animate-spin fill-[#047857] text-gray-400" />
          <p className="font-manrope font-semibold text-[13px] text-gray-500 leading-[120%] sm:text-base">
            Em breve, este produto será seu!
          </p>
        </div>
      </div>
    </div>
  ) : null
}
