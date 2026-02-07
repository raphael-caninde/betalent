<?php

namespace App\Services\Payment;

use App\Enums\TicketStatusEnum;
use App\Jobs\ProcessClientPaymentJob;
use App\Models\Ticket;
use App\Services\Asaas\AsaasClientServiceContract;
use App\Traits\ResponseJson;
use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentService implements PaymentServiceContract
{
    use ResponseJson;

    public function __construct(protected AsaasClientServiceContract $asaasClientService)
    {
    }


    /**
     * @param $customerId
     * @param $value
     * @param $billingType
     * @return PromiseInterface|Response
     */
    public function createAsaasPayment($customerId, $value, $billingType): PromiseInterface|Response
    {
        return $this->asaasClientService->post('/v3/payments', [
            'customer' => $customerId,
            'billingType' => $billingType,
            'value' => $value,
            'dueDate' => now()->addDays('9')->format('Y-m-d'),
            'description' => 'Boleto/Pix de pagamento da Trilha',
        ]);
    }

    /**
     * @param Request $data
     * @return JsonResponse
     */
    public function verifyPaymentAsaas(Request $data): JsonResponse
    {
        if (! $data->json('event')) {
            return self::responseJson([], 422);
        }

        if ($data->json('event') !== "PAYMENT_RECEIVED" && $data->json('event') !== "PAYMENT_CONFIRMED") {
            return self::responseJson([]);
        }

        $ticketData = Ticket::where('gateway_id', $data->json('payment.id'))
            ->where('status', TicketStatusEnum::WAYT_PAYMENT->value)
            ->first();

        if (empty($ticketData)) {
            Log::alert("PAYMENT ID NOT FOUND", [
                'payment_id' => $data->json('payment.id'),
                'payment_description' => $data->json('payment.description'),
                'payment_value' => $data->json('payment.value'),
                'payment_status' => $data->json('payment.status'),
                'payment_invoice_url' => $data->json('payment.invoiceUrl'),
            ]);

            return self::responseJson([
                'message' => __('messages.not_found_ticket')
            ], 200);
        }

        if ($ticketData->value != $data->json('payment.value')) {
            Log::alert("PAYMENT VALUE ARE NOT THE SAME", [
                'payment_id' => $data->json('payment.id'),
                'payment_description' => $data->json('payment.description'),
                'payment_value' => $data->json('payment.value'),
                'payment_status' => $data->json('payment.status'),
                'payment_invoice_url' => $data->json('payment.invoiceUrl'),
            ]);

            if ($data->json('payment.value') < $ticketData->value) {
                return self::responseJson([
                    'message' => __('messages.value_is_different')
                ], 404);
            }
        }

        $ticketData->payment_date = now();
        $ticketData->data = $data->json('payment');
        $ticketData->status = TicketStatusEnum::CONFIRMED->value;
        $ticketData->save();

        ProcessClientPaymentJob::dispatch($ticketData->id);

        return self::responseJson([
            'message' => __('messages.confirm_payment')
        ]);
    }
}
