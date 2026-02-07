import { CMConstants } from '@clickmax/constants'
import type { GetCheckoutDetails2xx } from '@clickmax/payments-sdk'
import { GoogleTagManager } from '@next/third-parties/google'
import { captureException } from '@sentry/nextjs'
import { isAxiosError } from 'axios'
import type { GetServerSidePropsContext, GetServerSidePropsResult } from 'next'
import Head from 'next/head'
import { t } from 'try'
import { SuccessPaymentComponent } from '@/entities/payments/ui/success-payment'
import { TicketPaymentComponent } from '@/entities/payments/ui/ticket'
import { paymentsRepository } from '@/shared/api/payments-repository'
import { cn } from '@/shared/lib/classnames'
import { Footer } from '@/widgets/footer'
import { Header } from '@/widgets/header'
import { SellOnClickmax } from '@/widgets/sell-on-clickmax'

type Props = {
  checkoutDetails: GetCheckoutDetails2xx
  checkoutId: string
}

function ThanksBuyPage({ checkoutDetails, checkoutId }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center bg-background px-4 shadow-background',
      )}
    >
      <Head>
        <title>Checkout - Excelente compra!</title>
      </Head>
      <GoogleTagManager gtmId="GTM-KFFQSWZC" />
      <Header />

      {checkoutDetails?.coverImage && (
        <img
          alt="checkout cover"
          className="mt-8 rounded-2xl sm:mt-[39px]"
          src={checkoutDetails.coverImage}
        />
      )}

      <div className="mt-[32px] mb-[32px] flex w-full max-w-[1024px] flex-col gap-12 rounded-2xl bg-white px-4 py-8 sm:mt-[39px] sm:mb-[24px] sm:px-6 sm:py-12">
        {['credit', 'subscription', 'pix'].includes(checkoutDetails.type) && (
          <SuccessPaymentComponent checkoutDetails={checkoutDetails} checkoutId={checkoutId} />
        )}

        {checkoutDetails.type === 'boleto' && (
          <TicketPaymentComponent checkoutDetails={checkoutDetails} checkoutId={checkoutId} />
        )}
      </div>

      <SellOnClickmax />
      <Footer />
    </div>
  )
}

export default ThanksBuyPage

export async function getServerSideProps(
  context: GetServerSidePropsContext<{
    id: string
  }>,
): Promise<GetServerSidePropsResult<Props>> {
  if (!context.params?.id) {
    return { notFound: true }
  }

  // Evita request se ID inválido
  if (!CMConstants.Regex.uuid.test(context.params.id)) {
    return { notFound: true }
  }

  const [ok, error, response] = await t(paymentsRepository.getCheckoutDetails(context.params.id))

  if (!ok) {
    // Handle 404 and network errors without logging
    if (isAxiosError(error) && (!error.response || error.response.status === 404)) {
      return { notFound: true }
    }

    // Log other errors before returning notFound
    captureException(error, { extra: { checkoutId: context.params.id } })
    return { notFound: true }
  }

  return {
    props: {
      checkoutDetails: response,
      checkoutId: context.params.id,
    },
  }
}
