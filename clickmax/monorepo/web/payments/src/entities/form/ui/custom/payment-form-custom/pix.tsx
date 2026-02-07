import type { GetOfferCheckout2xx, OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import { parseISO } from 'date-fns'
import { useEffect, useRef, useState } from 'react'
import QRCode from 'react-qr-code'
import { PaymentErrorsInfo } from '@/entities/form/lib/payment-errors'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { handleCopyToClipboard } from '@/shared/lib/handle-copy-clipboard'
import { useConfigs } from '@/shared/model/use-configs'
import { ButtonCustomV2 } from '@/shared/ui/button-custom-v2'
import * as Icon from '@/shared/ui/icons'
import { PurchaseSummaryCustom } from '@/shared/ui/purchase-summary-custom'
import SpinnerV2 from '@/shared/ui/spinnerV2'
import { Tooltip } from '@/shared/ui/tooltip'
import { OrderBumpCustom } from '../order-bump-custom'

type PixInfoProps = {
  offerCheckout: GetOfferCheckout2xx
  handleSubmit: () => Promise<void>
  responseCheckout?: OfferCheckout2xxAnyOf
  responseErrorPayments?: ErrorGenerateCheckout
  isLoading?: boolean
}

export const PixInfo = ({
  offerCheckout,
  responseCheckout,
  responseErrorPayments,
  isLoading,
  handleSubmit,
}: PixInfoProps) => {
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)

  const { configs } = useConfigs()

  const checkPaymentStatus = async (checkoutId: string) => {
    try {
      const response = await paymentsRepository.getCheckoutDetails(checkoutId)
      if (response.status === 'paid') {
        window.parent.postMessage(
          {
            shouldUpSellRedirect: true,
          },
          '*',
        )
        window.location.href = `/obrigado/${checkoutId}`
      }
    } catch (error) {
      console.error('Erro ao validar o PIX:', error)
    }
  }
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const pixContainerRef = useRef<HTMLDivElement>(null)

  const codeGenerate = responseCheckout?.type === 'pix' && responseCheckout.code

  useEffect(() => {
    if (loading && pixContainerRef.current) {
      setTimeout(() => {
        pixContainerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 120)
    }
  }, [loading])

  useEffect(() => {
    if (responseCheckout && responseCheckout.type === 'pix') {
      intervalRef.current = setInterval(() => void checkPaymentStatus(responseCheckout.id), 20000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [responseCheckout])

  useEffect(() => {
    if (
      responseCheckout &&
      responseCheckout.type === 'pix' &&
      responseCheckout.expirationDateTime
    ) {
      const expirationTime = parseISO(responseCheckout.expirationDateTime).getTime()
      const updateRemainingTime = () => {
        const currentTime = Date.now()
        const remainingTime = Math.max(expirationTime - currentTime, 0)
        setTime(Math.floor(remainingTime / 1000))
      }

      const intervalId = setInterval(updateRemainingTime, 1000)

      return () => clearInterval(intervalId)
    }

    return undefined
  }, [responseCheckout])

  useEffect(() => {
    if (isLoading) {
      setLoading(true)
    }
  }, [isLoading])

  const minutes = Math.floor(time / 60)
  const seconds = time % 60

  return (
    <div className="flex w-full flex-col gap-2">
      <OrderBumpCustom offerCheckout={offerCheckout} />

      <PurchaseSummaryCustom
        name={offerCheckout?.name || ''}
        rate={0}
        shipping={0}
        discount={
          offerCheckout?.newPrice ? offerCheckout?.originalPrice - offerCheckout?.newPrice : 0
        }
        newValue={offerCheckout?.newPrice}
        originalValue={offerCheckout.originalPrice}
        showDiscount
        value={offerCheckout.newPrice ? offerCheckout.newPrice : offerCheckout?.originalPrice}
        orderBump={offerCheckout?.orderBumps}
      />

      {loading ? (
        <div
          ref={pixContainerRef}
          className="mt-8 mb-2 flex w-full animate-slide-in-from-top flex-col gap-5 rounded-lg border border-[#E4E4E7] p-6"
        >
          <div className="flex w-full flex-col items-start justify-start gap-4 rounded-lg bg-zinc-100 px-4 py-3">
            <div className="flex w-full items-center justify-center gap-3">
              <p
                className="font-inter font-normal text-neutral-800 text-sm leading-none"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                }}
              >
                Este código Pix expira em
              </p>
              <div className="flex items-center justify-start">
                <div className="flex items-center justify-center gap-2 rounded-sm bg-white p-2">
                  <p
                    className={cn('font-bold font-inter text-base text-rose-600 leading-none', {
                      [`text-[${configs.buttons.buttonStyle.default.backgroundColor}]`]:
                        codeGenerate,
                    })}
                  >
                    {codeGenerate ? minutes.toString().padStart(2, '0') : '00'}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-sm px-0.5 py-2">
                  <p
                    className={cn('font-bold font-inter text-base text-rose-600 leading-none', {
                      [`text-[${configs.buttons.buttonStyle.default.backgroundColor}]`]:
                        codeGenerate,
                    })}
                  >
                    :
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-sm bg-white p-2">
                  <p
                    className={cn('font-bold font-inter text-base text-rose-600 leading-none', {
                      [`text-[${configs.buttons.buttonStyle.default.backgroundColor}]`]:
                        codeGenerate,
                    })}
                  >
                    {codeGenerate ? seconds.toString().padStart(2, '0') : '00'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h4
              className="font-bold font-inter text-[#09090be6] text-base"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
              }}
            >
              Pagar com QR Code
            </h4>

            <div className="flex flex-wrap gap-3">
              <ol
                className="flex list-inside list-decimal flex-col gap-3 font-inter font-normal text-[#18181bcc] text-sm"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                }}
              >
                <li>Entre no seu Internet Banking ou app do seu banco.</li>
                <li>Escolha a opção Pix para realizar um pagamento.</li>
                <li>Use a câmera para escanear o código ao lado e concluir a transação.</li>
              </ol>

              {codeGenerate ? (
                <QRCode
                  size={100}
                  style={{ height: 'auto', maxWidth: '100px', width: '100%' }}
                  value={responseCheckout.code}
                  className="mx-auto"
                  viewBox={'0 0 142 142'}
                />
              ) : (
                <SpinnerV2 className="mx-auto" />
              )}
            </div>
          </div>

          <hr className="h-[1px] w-full bg-[#E4E4E7]" />

          <div className="flex flex-col gap-4">
            <h4
              className="font-bold font-inter text-[#09090be6] text-base"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
              }}
            >
              Pagar com Pix Copia e Cola
            </h4>

            <p
              className='font-inter font-normal text-[#18181bcc] text-sm">'
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
              }}
            >
              Se preferir, copie o código Pix abaixo, no seu banco selecione a opção Pix Copia e
              Cola e finalize sua compra!
            </p>
            <div className="min-h-[40px] rounded-md bg-[#f4f4f5cc] px-3 py-2">
              <p className="break-all font-inter font-normal text-[#09090B] text-sm leading-5">
                {codeGenerate ? responseCheckout.code : 'Gerando...'}
              </p>
            </div>

            <Tooltip text="Código copiado!" open={tooltipOpen}>
              <ButtonCustomV2
                type="button"
                disabled={!codeGenerate}
                onClick={() => {
                  if (responseCheckout?.type === 'pix') {
                    handleCopyToClipboard(responseCheckout.code)
                    setTooltipOpen(true)
                    setTimeout(() => setTooltipOpen(false), 1500)
                  }
                }}
              >
                Copiar código <Icon.SquareCopy />
              </ButtonCustomV2>
            </Tooltip>

            {responseErrorPayments?.message ? (
              <div className="flex flex-row items-center gap-2 rounded-lg bg-red-100 p-3">
                <Icon.IconError />
                <p className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
                  {PaymentErrorsInfo({
                    error: responseErrorPayments.message,
                  })}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <ButtonCustomV2
          type="button"
          disabled={responseCheckout?.type === 'pix'}
          className="mt-6 mb-2"
          onClick={() => {
            void handleSubmit()
          }}
        >
          Gerar pix
        </ButtonCustomV2>
      )}
    </div>
  )
}
