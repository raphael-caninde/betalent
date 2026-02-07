<?php

namespace App\Services\WhatsappCloudApi;

use Illuminate\Support\Facades\{Http, Log};

class WhatsappCloudService
{
    protected string $account_token;
    protected string $phone_number_id;
    protected string $api_url;

    public function __construct()
    {
        $this->account_token   = config('services.whatsapp.account_token');
        $this->phone_number_id = config('services.whatsapp.phone_number_id');
        $this->api_url         = config('services.whatsapp.api_url');
    }

    /**
     * Envia uma mensagem de template
     */
    public function sendTemplate(string $to, string $templateType, string $templateName, array $components = []): array
    {
        $url = "{$this->api_url}/{$this->phone_number_id}/messages";

        $payload = [
            'messaging_product' => 'whatsapp',
            'to'                => $to,
            'type'              => $templateType,
            'template'          => [
                'name'       => $templateName,
                'language'   => ['code' => 'pt_BR'],
                'components' => $components,
            ],
        ];

        return $this->sendRequest($url, $payload);
    }

    /**
     * Envia uma mensagem de texto simples
     * (só funciona após o usuário responder um template)
     */
    public function sendTextMessage(string $to, string $message): array
    {
        $url = "{$this->api_url}/{$this->phone_number_id}/messages";

        $payload = [
            'messaging_product' => 'whatsapp',
            'recipient_type'    => 'individual',
            'to'                => $to,
            'type'              => 'text',
            'text'              => [
                'preview_url' => false,
                'body'        => $message,
            ],
        ];

        return $this->sendRequest($url, $payload);
    }

    /**
     * Envia requisição HTTP para API do WhatsApp
     */
    protected function sendRequest(string $url, array $payload): array
    {
        try {
            $response = Http::withToken($this->account_token)->post($url, $payload);

            if ($response->successful()) {
                Log::channel('whatsapp_cloud_api')->info("Mensagem {$payload['template']['name']} enviada com sucesso", [
                    'to'      => $payload['to'],
                    'payload' => $payload,
                ]);

                return [
                    'success' => true,
                    'data'    => $response->json(),
                ];
            }

            Log::channel('whatsapp_cloud_api')->error('WhatsApp API error', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            return [
                'success' => false,
                'data'    => $response->json(),
            ];
        } catch (\Exception $e) {
            Log::channel('whatsapp_cloud_api')->error('WhatsApp service exception', [
                'message' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'data'    => $e->getMessage(),
            ];
        }
    }
}
